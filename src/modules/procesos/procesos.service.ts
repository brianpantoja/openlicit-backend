import { Injectable, Inject } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { firstValueFrom } from 'rxjs';
import { SearchProcesoDto } from './dto/search-proceso.dto';
import { SearchProcesoResponseDto, ProcesoResponseDto } from './dto/proceso-response.dto';
import { EstadoProceso } from './entities/estado-proceso.entity';
import { TipoProceso } from './entities/tipo-proceso.entity';

@Injectable()
export class ProcesosService {
  private readonly SECOP_API_URL = 'https://www.datos.gov.co/resource/p6dx-8zbt.json';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(EstadoProceso)
    private readonly estadoProcesoRepository: Repository<EstadoProceso>,
    @InjectRepository(TipoProceso)
    private readonly tipoProcesoRepository: Repository<TipoProceso>,
  ) {}

  async searchProcesses(searchDto: SearchProcesoDto): Promise<SearchProcesoResponseDto> {
    const {
      searchText,
      unspscCode,
      statusId,
      processTypeId,
      publicationDateFrom,
      publicationDateTo,
      page = 1,
      limit = 10,
    } = searchDto;

    // Construir parámetros para la API del SECOP
    const params = await this.buildSecopParams(searchDto);
    
    try {
      // Hacer petición a la API del SECOP
      const response = await firstValueFrom(
        this.httpService.get(this.SECOP_API_URL, { params })
      );

      // Transformar respuesta del SECOP a nuestro DTO
      const procesos = response.data as any[];
      const total = procesos.length;

      // Aplicar paginación manualmente
      const startIndex = (page - 1) * limit;
      const paginatedProcesos = procesos.slice(startIndex, startIndex + limit);

      const results: ProcesoResponseDto[] = paginatedProcesos.map(proceso => 
        this.mapSecopToProcesoDto(proceso)
      );

      return {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        results,
      };
    } catch (error) {
      throw new Error(`Error al consultar API SECOP: ${error.message}`);
    }
  }

 private async buildSecopParams(searchDto: SearchProcesoDto): Promise<any> {
  const params: any = {};
  const { 
    searchText, 
    unspscCode, 
    statusId, 
    processTypeId, 
    publicationDateFrom, 
    publicationDateTo 
  } = searchDto;

  let whereConditions: string[] = [];

  // Text search
  if (searchText) {
    params.$q = searchText;
  }

  // UNSPSC filter
  if (unspscCode) {
    whereConditions.push(`codigo_principal_de_categoria like '%${unspscCode}%'`);
  }

  // Status filter
  if (statusId) {
    const estado = await this.estadoProcesoRepository.findOne({ where: { id: statusId } });
    if (estado) {
      whereConditions.push(`estado_del_procedimiento like '%${this.mapEstadoToSecop(estado.nombre)}%'`);
    }
  }

  // Process Type filter - NUEVO SISTEMA CON MAPEO INTELIGENTE
  if (processTypeId) {
    const tipoProceso = await this.tipoProcesoRepository.findOne({ where: { id: processTypeId } });
    if (tipoProceso) {
      const condiciones = this.generarCondicionesTipoProceso(tipoProceso.nombre);
      whereConditions.push(`(${condiciones.join(' or ')})`);
      
    }
  }

  // Date range filter
 if (publicationDateFrom || publicationDateTo) {
  let dateCondition = '';
  
  if (publicationDateFrom && publicationDateTo) {
    // Rango completo
    dateCondition = `fecha_de_publicacion_del between '${publicationDateFrom}T00:00:00.000' and '${publicationDateTo}T23:59:59.999'`;
  } else if (publicationDateFrom) {
    // Solo fecha desde
    dateCondition = `fecha_de_publicacion_del >= '${publicationDateFrom}T00:00:00.000'`;
  } else if (publicationDateTo) {
    // Solo fecha hasta
    dateCondition = `fecha_de_publicacion_del <= '${publicationDateTo}T23:59:59.999'`;
  }
  
  if (dateCondition) {
    whereConditions.push(dateCondition);
  }
}

  // Combinar todas las condiciones con AND
  if (whereConditions.length > 0) {
    params.$where = whereConditions.join(' and ');
  }

  params.$limit = 1000;
  return params;
}

  // Mapear nombres de nuestro catálogo a cómo aparecen en el SECOP
  private mapEstadoToSecop(estado: string): string {
    const mapping: { [key: string]: string } = {
      'Publicado': 'Publicado',
      'Proceso en evaluación y observaciones': 'Evaluación',
      'Proceso adjudicado y celebrado': 'Adjudicado',
      'Proceso cancelado': 'Cancelado',
      'Obsoleto': 'Obsoleto'
    };
    return mapping[estado] || estado;
  }

private generarCondicionesTipoProceso(nombreTipo: string): string[] {
  const condiciones: string[] = [];
  
  // Mapeo de nuestros nombres sin acentos a los nombres del SECOP con acentos
  const mapeoSecop: { [key: string]: string[] } = {
    'solicitud de informacion a los proveedores': ['Solicitud de información a los Proveedores'],
    'licitacion publica': ['Licitación pública'],
    'contratacion directa': ['Contratación directa'],
    'contratacion directa (con ofertas)': ['Contratación Directa (con ofertas)'],
    'minima cuantia': ['Mínima cuantía'],
    'contratacion regimen especial': ['Contratación régimen especial'],
    'contratacion regimen especial (con ofertas)': ['Contratación régimen especial (con ofertas)'],
    'seleccion abreviada de menor cuantia': ['Selección Abreviada de Menor Cuantía'],
    'seleccion abreviada subasta inversa': ['Selección abreviada subasta inversa'],
    'seleccion abreviada menor cuantia sin manifestacion de interes': ['Seleccion Abreviada Menor Cuantia Sin Manifestacion Interes'],
    'licitacion publica acuerdo marco de precios': ['Licitación Pública Acuerdo Marco de Precios'],
    'licitacion publica obra publica': ['Licitación pública Obra Publica'],
    'concurso de meritos con precalificacion': ['Concurso de méritos con precalificación'],
    'concurso de meritos abierto': ['Concurso de méritos abierto'],
    'enajenacion de bienes con subasta': ['Enajenación de bienes con subasta'],
    'enajenacion de bienes con sobre cerrado': ['Enajenación de bienes con sobre cerrado'],
    'subasta de prueba': ['Subasta de prueba']
  };

  const nombreLower = nombreTipo.toLowerCase();
  
  // Si tenemos mapeo definido, usar las variantes del SECOP
  if (mapeoSecop[nombreLower]) {
    mapeoSecop[nombreLower].forEach(varianteSecop => {
      condiciones.push(`modalidad_de_contratacion = '${varianteSecop}'`);
    });
  } else {
    // Por defecto, búsqueda exacta con nuestro nombre
    condiciones.push(`modalidad_de_contratacion = '${nombreTipo}'`);
  }

  // Siempre incluir búsqueda parcial por seguridad
  condiciones.push(`lower(modalidad_de_contratacion) like '%${nombreLower}%'`);

  return condiciones;
}
  private mapSecopToProcesoDto(secopData: any): ProcesoResponseDto {
    return {
      processId: secopData.id_del_proceso,
      reference: secopData.referencia_del_proceso,
      title: secopData.nombre_del_procedimiento,
      description: secopData.descripci_n_del_procedimiento,
      publicationDate: secopData.fecha_de_publicacion_del ? 
        new Date(secopData.fecha_de_publicacion_del) : undefined,
      offerReceptionDate: secopData.fecha_de_recepcion_de ? 
        new Date(secopData.fecha_de_recepcion_de) : undefined,
      estimatedOpeningDate: secopData.fecha_de_apertura_de_respuesta ? 
        new Date(secopData.fecha_de_apertura_de_respuesta) : undefined,
      region: secopData.departamento_entidad,
      entity: secopData.entidad,
      basePrice: secopData.precio_base ? parseFloat(secopData.precio_base) : undefined,
      contractingMode: secopData.modalidad_de_contratacion,
      status: secopData.estado_del_procedimiento ? 
        { id: 0, name: secopData.estado_del_procedimiento } : undefined,
      processType: secopData.modalidad_de_contratacion ? 
        { id: 0, name: secopData.modalidad_de_contratacion } : undefined,
      unspsc: secopData.codigo_principal_de_categoria ? 
        { code: secopData.codigo_principal_de_categoria, description: '' } : undefined,
    };
  }

  // Métodos adicionales para obtener los catálogos
  async getEstados(): Promise<EstadoProceso[]> {
    return this.estadoProcesoRepository.find();
  }

  async getTiposProceso(): Promise<TipoProceso[]> {
    return this.tipoProcesoRepository.find();
  }
}
