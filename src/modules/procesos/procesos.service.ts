// procesos.service.ts
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { SearchProcesoDto } from './dto/search-proceso.dto';
import {
  SearchProcesoResponseDto,
  ProcesoResponseDto,
} from './dto/proceso-response.dto';
import { EstadoProceso } from './entities/estado-proceso.entity';
import { TipoProceso } from './entities/tipo-proceso.entity';
import { formatRegionForSecop } from 'src/common/shared/utils/secop-formatters';

interface SecopProcess {
  id_del_proceso: string;
  referencia_del_proceso?: string;
  nombre_del_procedimiento?: string;
  descripci_n_del_procedimiento?: string;
  fecha_de_publicacion_del?: string;
  fecha_de_recepcion_de?: string;
  fecha_de_apertura_de_respuesta?: string;
  departamento_entidad?: string;
  entidad?: string;
  precio_base?: string | number;
  modalidad_de_contratacion?: string;
  estado_del_procedimiento?: string;
  codigo_principal_de_categoria?: string;

  nit_entidad?: string;
  ciudad_entidad?: string;
  ordenentidad?: string;
  fase?: string;
  duracion?: string | number;
  unidad_de_duracion?: string;
  tipo_de_contrato?: string;
  adjudicado?: string;
  valor_total_adjudicacion?: string | number;
  fecha_adjudicacion?: string;
  proveedores_unicos_con?: string | number;
  visualizaciones_del?: string | number;
  numero_de_lotes?: string | number;
  urlproceso?: { url?: string } | string;
}

interface SecopApiParams {
  $q?: string;
  $where?: string;
  $limit?: number;
}

@Injectable()
export class ProcesosService {
  private readonly SECOP_API_URL =
    'https://www.datos.gov.co/resource/p6dx-8zbt.json';
  private readonly SECOP_WEB_URL = 'https://www.secop.gov.co/processes';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(EstadoProceso)
    private readonly estadoProcesoRepository: Repository<EstadoProceso>,
    @InjectRepository(TipoProceso)
    private readonly tipoProcesoRepository: Repository<TipoProceso>,
  ) {}

  async searchProcesses(
    searchDto: SearchProcesoDto,
  ): Promise<SearchProcesoResponseDto> {
    const { page = 1, limit = 10 } = searchDto;

    // Build parameters for SECOP API
    const params = await this.buildSecopParams(searchDto);

    try {
      // Make request to SECOP API
      const response = await firstValueFrom(
        this.httpService.get<SecopProcess[]>(this.SECOP_API_URL, { params }),
      );

      // Transform SECOP response to DTO
      const processes = response.data;
      const total = processes.length;

      // Apply pagination manually
      const startIndex = (page - 1) * limit;
      const paginatedProcesses = processes.slice(
        startIndex,
        startIndex + limit,
      );

      const results: ProcesoResponseDto[] = paginatedProcesses.map((process) =>
        this.mapSecopToProcesoDto(process),
      );

      return {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        results,
      };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      throw new Error(`Error consulting SECOP API: ${errorMessage}`);
    }
  }

  private async buildSecopParams(
    searchDto: SearchProcesoDto,
  ): Promise<SecopApiParams> {
    const params: SecopApiParams = {};
    const {
      searchText,
      unspscCode,
      statusId,
      processTypeId,
      publicationDateFrom,
      publicationDateTo,
      offerReceptionDateFrom,
      offerReceptionDateTo,
      estimatedOpeningDateFrom,
      estimatedOpeningDateTo,
      basePriceMin,
      basePriceMax,
      region,
      entityName,
      processTitle,
      processDescription,
    } = searchDto;

    const whereConditions: string[] = [];

    if (entityName) {
      whereConditions.push(
        `lower(entidad) like '%${entityName.toLowerCase()}%'`,
      );
    }

    if (processTitle) {
      whereConditions.push(
        `lower(nombre_del_procedimiento) like '%${processTitle.toLowerCase()}%'`,
      );
    }

    if (processDescription) {
      whereConditions.push(
        `lower(descripci_n_del_procedimiento) like '%${processDescription.toLowerCase()}%'`,
      );
    }

    // Búsqueda general (SOLO si no hay campos específicos)
    if (searchText && !entityName && !processTitle && !processDescription) {
      params.$q = searchText;
    }

    // UNSPSC filter
    if (unspscCode) {
      whereConditions.push(
        `codigo_principal_de_categoria like '%${unspscCode}%'`,
      );
    }

    // Status filter
    if (statusId) {
      const status = await this.estadoProcesoRepository.findOne({
        where: { id: statusId },
      });
      if (status) {
        const secopStatus = this.mapStatusToSecop(status.name);
        whereConditions.push(
          `estado_del_procedimiento like '%${secopStatus}%'`,
        );
      }
    }

    // Process Type filter
    if (processTypeId) {
      const processType = await this.tipoProcesoRepository.findOne({
        where: { id: processTypeId },
      });
      if (processType) {
        const conditions = this.generateProcessTypeConditions(processType.name);
        if (conditions.length > 0) {
          whereConditions.push(`(${conditions.join(' or ')})`);
        }
      }
    }

    // Region filter
    if (region) {
      const secopRegion = formatRegionForSecop(region);

      // Para Bogotá, buscar tanto por departamento como por ciudad
      if (secopRegion === 'Distrito Capital de Bogotá') {
        whereConditions.push(
          `(departamento_entidad = '${secopRegion}' OR ciudad_entidad = 'Bogotá')`,
        );
      } else {
        whereConditions.push(`departamento_entidad = '${secopRegion}'`);
      }
    }

    // Publication Date range filter
    if (publicationDateFrom || publicationDateTo) {
      const dateCondition = this.buildDateCondition(
        'fecha_de_publicacion_del',
        publicationDateFrom,
        publicationDateTo,
      );
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    // Offer Reception Date range filter
    if (offerReceptionDateFrom || offerReceptionDateTo) {
      const dateCondition = this.buildDateCondition(
        'fecha_de_recepcion_de',
        offerReceptionDateFrom,
        offerReceptionDateTo,
      );
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    // Estimated Opening Date range filter
    if (estimatedOpeningDateFrom || estimatedOpeningDateTo) {
      const dateCondition = this.buildDateCondition(
        'fecha_de_apertura_de_respuesta',
        estimatedOpeningDateFrom,
        estimatedOpeningDateTo,
      );
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    // Price range filter
    if (basePriceMin !== undefined || basePriceMax !== undefined) {
      const priceCondition = this.buildPriceCondition(
        basePriceMin,
        basePriceMax,
      );
      if (priceCondition) {
        whereConditions.push(priceCondition);
      }
    }

    // Combine all conditions with "and"
    if (whereConditions.length > 0) {
      params.$where = whereConditions.join(' and ');
    }

    params.$limit = 5000;
    return params;
  }

  private buildDateCondition(
    fieldName: string,
    dateFrom?: string,
    dateTo?: string,
  ): string {
    if (dateFrom && dateTo) {
      return `${fieldName} between '${dateFrom}' and '${dateTo}'`;
    } else if (dateFrom) {
      return `${fieldName} >= '${dateFrom}'`;
    } else if (dateTo) {
      return `${fieldName} <= '${dateTo}'`;
    }
    return '';
  }

  private buildPriceCondition(priceMin?: number, priceMax?: number): string {
    if (priceMin !== undefined && priceMax !== undefined) {
      return `precio_base between ${priceMin} and ${priceMax}`;
    } else if (priceMin !== undefined) {
      return `precio_base >= ${priceMin}`;
    } else if (priceMax !== undefined) {
      return `precio_base <= ${priceMax}`;
    }
    return '';
  }

  // Generate SECOP link
  private generateSecopLink(processId: string): string {
    if (!processId) return '';
    return `${this.SECOP_WEB_URL}/${processId}`;
  }

  // Map our catalog names to how they appear in SECOP
  private mapStatusToSecop(status: string): string {
    const mapping: { [key: string]: string } = {
      Publicado: 'Publicado',
      Obsoleto: 'Cancelado',
      'Proceso adjudicado y celebrado': 'Seleccionado',
      'Proceso cancelado': 'Cancelado',
      'Proceso en evaluación y observaciones': 'Evaluación',
    };

    return mapping[status] || status;
  }

  private generateProcessTypeConditions(nombreTipo: string): string[] {
    const condiciones: string[] = [];

    const mapeoSecop: { [key: string]: string[] } = {
      'solicitud de informacion a los proveedores': [
        'Solicitud de información a los Proveedores',
      ],
      'licitacion publica': ['Licitación pública'],
      'contratacion directa': ['Contratación directa'],
      'contratacion directa (con ofertas)': [
        'Contratación Directa (con ofertas)',
      ],
      'minima cuantia': ['Mínima cuantía'],
      'contratacion regimen especial': ['Contratación régimen especial'],
      'contratacion regimen especial (con ofertas)': [
        'Contratación régimen especial (con ofertas)',
      ],
      'seleccion abreviada de menor cuantia': [
        'Selección Abreviada de Menor Cuantía',
      ],
      'seleccion abreviada subasta inversa': [
        'Selección abreviada subasta inversa',
      ],
      'seleccion abreviada menor cuantia sin manifestacion de interes': [
        'Seleccion Abreviada Menor Cuantia Sin Manifestacion Interes',
      ],
      'licitacion publica acuerdo marco de precios': [
        'Licitación Pública Acuerdo Marco de Precios',
      ],
      'licitacion publica obra publica': ['Licitación pública Obra Publica'],
      'concurso de meritos con precalificacion': [
        'Concurso de méritos con precalificación',
      ],
      'concurso de meritos abierto': ['Concurso de méritos abierto'],
      'enajenacion de bienes con subasta': [
        'Enajenación de bienes con subasta',
      ],
      'enajenacion de bienes con sobre cerrado': [
        'Enajenación de bienes con sobre cerrado',
      ],
      'subasta de prueba': ['Subasta de prueba'],
    };

    const nombreLower = nombreTipo.toLowerCase();

    // Si tenemos mapeo definido, usar las variantes del SECOP
    if (mapeoSecop[nombreLower]) {
      mapeoSecop[nombreLower].forEach((varianteSecop) => {
        condiciones.push(`modalidad_de_contratacion = '${varianteSecop}'`);
      });
    } else {
      // Por defecto, búsqueda exacta con nuestro nombre
      condiciones.push(`modalidad_de_contratacion = '${nombreTipo}'`);
    }

    // Siempre incluir búsqueda parcial por seguridad
    condiciones.push(
      `lower(modalidad_de_contratacion) like '%${nombreLower}%'`,
    );

    return condiciones;
  }

  private mapSecopToProcesoDto(secopData: SecopProcess): ProcesoResponseDto {
    const parseNumber = (
      value: string | number | undefined,
    ): number | undefined => {
      if (!value && value !== 0) return undefined;

      if (typeof value === 'number') return value;

      if (typeof value === 'string') {
        const cleaned = value.replace(/[^\d.,]/g, '');
        const normalized = cleaned.replace(',', '.');
        const parsed = parseFloat(normalized);
        return isNaN(parsed) ? undefined : parsed;
      }

      return undefined;
    };

    const parseBoolean = (value: string | undefined): boolean | undefined => {
      if (!value) return undefined;
      return (
        value.toLowerCase() === 'si' ||
        value.toLowerCase() === 'true' ||
        value === '1'
      );
    };

    const safeDate = (dateString: string | undefined): Date | undefined => {
      if (!dateString) return undefined;
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? undefined : date;
    };

    // Manejar urlproceso que viene como objeto
    const parseSecopLink = (
      urlProceso: { url?: string } | string | undefined,
    ): string | undefined => {
      if (!urlProceso) return this.generateSecopLink(secopData.id_del_proceso);

      if (typeof urlProceso === 'string') {
        return urlProceso;
      }

      if (typeof urlProceso === 'object' && urlProceso.url) {
        return urlProceso.url;
      }

      return this.generateSecopLink(secopData.id_del_proceso);
    };

    return {
      processId: secopData.id_del_proceso,
      reference: secopData.referencia_del_proceso,
      title: secopData.nombre_del_procedimiento,
      description: secopData.descripci_n_del_procedimiento,
      publicationDate: safeDate(secopData.fecha_de_publicacion_del),
      offerReceptionDate: safeDate(secopData.fecha_de_recepcion_de),
      estimatedOpeningDate: safeDate(secopData.fecha_de_apertura_de_respuesta),
      region: secopData.departamento_entidad,
      entity: secopData.entidad,
      basePrice: parseNumber(secopData.precio_base),
      contractingMode: secopData.modalidad_de_contratacion,

      entityNit: secopData.nit_entidad,
      entityCity: secopData.ciudad_entidad,
      entityOrder: secopData.ordenentidad,
      phase: secopData.fase,
      duration: parseNumber(secopData.duracion),
      durationUnit: secopData.unidad_de_duracion,
      contractType: secopData.tipo_de_contrato,
      procedureState: secopData.estado_del_procedimiento,
      adjudicated: parseBoolean(secopData.adjudicado),
      adjudicatedValue: parseNumber(secopData.valor_total_adjudicacion),
      adjudicatedDate: safeDate(secopData.fecha_adjudicacion),
      providersWithOffers: parseNumber(secopData.proveedores_unicos_con),
      visualizations: parseNumber(secopData.visualizaciones_del),
      lotsNumber: parseNumber(secopData.numero_de_lotes),

      status: secopData.estado_del_procedimiento
        ? { id: 0, name: secopData.estado_del_procedimiento }
        : undefined,
      processType: secopData.modalidad_de_contratacion
        ? { id: 0, name: secopData.modalidad_de_contratacion }
        : undefined,
      unspsc: secopData.codigo_principal_de_categoria
        ? { code: secopData.codigo_principal_de_categoria, description: '' }
        : undefined,
      secopLink: parseSecopLink(secopData.urlproceso), // ✅ Manejo correcto de urlproceso
    };
  }

  // Additional methods to get catalogs
  async getStatuses(): Promise<EstadoProceso[]> {
    return this.estadoProcesoRepository.find();
  }

  async getProcessTypes(): Promise<TipoProceso[]> {
    return this.tipoProcesoRepository.find();
  }

  async findProcessById(processId: string): Promise<ProcesoResponseDto | null> {
    try {
      const params = {
        $where: `id_del_proceso = '${processId}'`,
        $limit: 1,
      };

      const response = await firstValueFrom(
        this.httpService.get<SecopProcess[]>(this.SECOP_API_URL, { params }),
      );

      if (response.data && response.data.length > 0) {
        return this.mapSecopToProcesoDto(response.data[0]);
      }

      return null;
    } catch (error) {
      console.error('Error al buscar proceso por ID:', error);
      return null;
    }
  }
}
