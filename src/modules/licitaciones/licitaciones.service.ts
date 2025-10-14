import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { LicitacionDto } from './dto/licitacion.dto';

@Injectable()
export class LicitacionesService {
  private readonly logger = new Logger(LicitacionesService.name);
  private readonly baseUrl = 'https://www.datos.gov.co/resource/p6dx-8zbt.json';
  private readonly pageSize = Number(process.env.SECOP_PAGE_SIZE) || 100;
  private readonly maxPages = Number(process.env.SECOP_MAX_PAGES) || 200;

  private cacheProcesos: LicitacionDto[] | null = null;

  constructor(private readonly http: HttpService) {}

  private getAuthHeaders() {
    return process.env.SECOP_TOKEN ? { 'X-App-Token': process.env.SECOP_TOKEN } : {};
  }

  private toNumber(value: any): number | null {
    if (value === undefined || value === null || value === '') return null;
    const n = parseFloat(String(value).replace(/,/g, ''));
    return isNaN(n) ? null : n;
  }

  private mapToDto(item: any): LicitacionDto {
    const sectorDetectado = this.detectarSector(item);

    return {
      id: item.id_del_proceso || '',
      referencia: item.referencia_del_proceso || '',
      entidad: item.entidad || '',
      nitEntidad: item.nit_entidad || '',
      departamento: item.departamento_entidad || '',
      municipio: item.ciudad_entidad || '',
      objeto: item.nombre_del_procedimiento || '',
      detalle: item.descripci_n_del_procedimiento || '',
      modalidad: item.modalidad_de_contratacion || '',
      tipoContrato: item.tipo_de_contrato || '',
      valor: this.toNumber(item.precio_base),
      estado: item.estado_del_procedimiento || '',
      fechaPublicacion: item.fecha_de_publicacion_del || '',
      urlProceso: item.urlproceso?.url || '',
      urlSecop: 'https://community.secop.gov.co',
      documentos: null,
      sector: sectorDetectado, // unificado
    };
  }

  /** Clasificador automático de sector basado en texto libre */
  private detectarSector(item: any): string {
    const texto = `${item.nombre_del_procedimiento ?? ''} ${item.descripci_n_del_procedimiento ?? ''}`.toLowerCase();

    if (/software|informátic|sistemas|tecnolog/i.test(texto)) return 'Tecnología e Informática';
    if (/obra|construcci|infraestructura|arquitect/i.test(texto)) return 'Construcción e Infraestructura';
    if (/hospital|salud|clínica|médic|biomédic/i.test(texto)) return 'Salud';
    if (/educaci|colegio|universidad|docente/i.test(texto)) return 'Educación';
    if (/transporte|vehícul|carretera|movilidad/i.test(texto)) return 'Transporte y Logística';
    if (/agro|ganader|pesca|rural|agrícol/i.test(texto)) return 'Agropecuario';
    if (/financier|banco|seguros|fiduciari/i.test(texto)) return 'Servicios Financieros';
    if (/limpieza|aseo|servicio general|mantenimiento/i.test(texto)) return 'Servicios Generales';
    if (/seguridad|vigilancia|cctv|guardia|defensa/i.test(texto)) return 'Seguridad y Defensa';

    return 'Otro';
  }

  /** Descarga todos los procesos de un departamento opcional */
  async fetchAllProcesos(departamento?: string, estado?: string): Promise<LicitacionDto[]> {
    const all: LicitacionDto[] = [];
    const unique = new Map<string, LicitacionDto>();

    let offset = 0;
    let page = 0;

    while (page < this.maxPages) {
      let url = `${this.baseUrl}?$limit=${this.pageSize}&$offset=${offset}`;
      if (estado) url += `&estado_del_procedimiento=${encodeURIComponent(estado)}`;
      if (departamento) url += `&departamento_entidad=${encodeURIComponent(departamento)}`;

      this.logger.debug(`Fetching SECOP: ${url}`);

      try {
        const { data } = await firstValueFrom(
          this.http.get(url, { headers: this.getAuthHeaders() }),
        );

        if (!data || data.length === 0) break;

        const mapped = data.map((d) => this.mapToDto(d));
        mapped.forEach((p) => {
          if (!unique.has(p.id)) unique.set(p.id, p);
        });

        if (data.length < this.pageSize) break;
        offset += this.pageSize;
        page++;
      } catch (err) {
        this.logger.error(`Error al obtener procesos: ${err.message}`);
        break;
      }
    }

    this.cacheProcesos = Array.from(unique.values());
    this.logger.debug(`Total procesos obtenidos: ${this.cacheProcesos.length}`);
    return this.cacheProcesos;
  }

  /** Resumen rápido de procesos */
  async getConvocadosResumen(filters?: { departamento?: string; municipio?: string; estado?: string }) {
    const procesos = await this.fetchAllProcesos(filters?.departamento, filters?.estado);
    return { total: procesos.length, sample: procesos.slice(0, 100) };
  }

  /** Filtros de procesos por perfil, incluyendo sector */
  async getConvocadosPorPerfil(
    filters: {
      departamento?: string;
      municipio?: string;
      valor_min?: number;
      valor_max?: number;
      estado?: string;
      sector?: string;
    },
    page = 1,
    limit = 50,
  ): Promise<{
    totalProcesos: number;
    page: number;
    limit: number;
    filtrosAplicados: typeof filters;
    procesos: LicitacionDto[];
  }> {
    const offset = (page - 1) * limit;
    let url = `${this.baseUrl}?$limit=${limit}&$offset=${offset}`;

    if (filters.estado) url += `&estado_del_procedimiento=${encodeURIComponent(filters.estado)}`;
    if (filters.departamento) url += `&departamento_entidad=${encodeURIComponent(filters.departamento)}`;
    if (filters.municipio) url += `&ciudad_entidad=${encodeURIComponent(filters.municipio)}`;

    this.logger.debug(`Fetching SECOP paginado: ${url}`);

    try {
      const { data } = await firstValueFrom(
        this.http.get(url, { headers: this.getAuthHeaders() }),
      );

      let mapped = data.map((d) => this.mapToDto(d));

      // Filtros de valor en memoria
      let filtrados = mapped.filter((p) => {
        if (filters.valor_min !== undefined && (p.valor === null || p.valor < filters.valor_min)) return false;
        if (filters.valor_max !== undefined && (p.valor === null || p.valor > filters.valor_max)) return false;
        return true;
      });

      // Filtro por sector
      if (filters.sector && filters.sector !== 'Todos') {
        filtrados = filtrados.filter((p) => p.sector === filters.sector);
      }

      return {
        totalProcesos: filtrados.length,
        page,
        limit,
        filtrosAplicados: filters,
        procesos: filtrados,
      };
    } catch (err) {
      this.logger.error(`Error al obtener procesos paginados: ${err.message}`);
      return {
        totalProcesos: 0,
        page,
        limit,
        filtrosAplicados: filters,
        procesos: [],
      };
    }
  }

  /** Devuelve los sectores detectados con cantidad de procesos */
  async getSectoresDetectados(): Promise<{ total: number; sectores: { nombre: string; cantidad: number }[] }> {
    const procesos = this.cacheProcesos ?? await this.fetchAllProcesos();

    const contador = new Map<string, number>();
    for (const p of procesos) {
      const sector = p.sector || 'Otro';
      contador.set(sector, (contador.get(sector) ?? 0) + 1);
    }

    const sectores = Array.from(contador.entries())
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);

    return { total: sectores.length, sectores };
  }
}
