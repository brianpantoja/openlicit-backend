// procesos.service.ts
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
  private readonly SECOP_WEB_URL = 'https://www.secop.gov.co/processes';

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
      offerReceptionDateFrom,
      offerReceptionDateTo,
      estimatedOpeningDateFrom,
      estimatedOpeningDateTo,
      basePriceMin,
      basePriceMax,
      region,
      page = 1,
      limit = 10,
    } = searchDto;

    // Build parameters for SECOP API
    const params = await this.buildSecopParams(searchDto);
    
    try {
      // Make request to SECOP API
      const response = await firstValueFrom(
        this.httpService.get(this.SECOP_API_URL, { params })
      );

      // Transform SECOP response to DTO
      const processes = response.data as any[];
      const total = processes.length;

      // Apply pagination manually
      const startIndex = (page - 1) * limit;
      const paginatedProcesses = processes.slice(startIndex, startIndex + limit);

      const results: ProcesoResponseDto[] = paginatedProcesses.map(process => 
        this.mapSecopToProcesoDto(process)
      );

      return {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        results,
      };
    } catch (error) {
      throw new Error(`Error consulting SECOP API: ${error.message}`);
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
      publicationDateTo,
      offerReceptionDateFrom,
      offerReceptionDateTo,
      estimatedOpeningDateFrom,
      estimatedOpeningDateTo,
      basePriceMin,
      basePriceMax,
      region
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
      const status = await this.estadoProcesoRepository.findOne({ where: { id: statusId } });
      if (status) {
        whereConditions.push(`estado_del_procedimiento like '%${this.mapStatusToSecop(status.name)}%'`);
      }
    }

    // Process Type filter
    if (processTypeId) {
      const processType = await this.tipoProcesoRepository.findOne({ where: { id: processTypeId } });
      if (processType) {
        const conditions = this.generateProcessTypeConditions(processType.name);
        whereConditions.push(`(${conditions.join(' or ')})`);
      }
    }

    // Region filter
    if (region) {
      whereConditions.push(`(departamento_entidad like '%${region}%' or ciudad_entidad like '%${region}%')`);
    }

    // Publication Date range filter
    if (publicationDateFrom || publicationDateTo) {
      const dateCondition = this.buildDateCondition(
        'fecha_de_publicacion_del',
        publicationDateFrom,
        publicationDateTo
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
        offerReceptionDateTo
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
        estimatedOpeningDateTo
      );
      if (dateCondition) {
        whereConditions.push(dateCondition);
      }
    }

    // Price range filter
    if (basePriceMin !== undefined || basePriceMax !== undefined) {
      const priceCondition = this.buildPriceCondition(basePriceMin, basePriceMax);
      if (priceCondition) {
        whereConditions.push(priceCondition);
      }
    }

    // Combine all conditions with and"
    if (whereConditions.length > 0) {
      params.$where = whereConditions.join(' and ');
    }

    params.$limit = 1000;
    return params;
  }

  private buildDateCondition(fieldName: string, dateFrom?: string, dateTo?: string): string {
    let dateCondition = '';
    
    if (dateFrom && dateTo) {
      // Full range
      dateCondition = `${fieldName} between '${dateFrom}T00:00:00.000' and '${dateTo}T23:59:59.999'`;
    } else if (dateFrom) {
      // Only from date
      dateCondition = `${fieldName} >= '${dateFrom}T00:00:00.000'`;
    } else if (dateTo) {
      // only to date
      dateCondition = `${fieldName} <= '${dateTo}T23:59:59.999'`;
    }
    
    return dateCondition;
  }

  private buildPriceCondition(priceMin?: number, priceMax?: number): string {
    let priceCondition = '';
    
    if (priceMin !== undefined && priceMax !== undefined) {
      // Full range
      priceCondition = `precio_base between ${priceMin} and ${priceMax}`;
    } else if (priceMin !== undefined) {
      // Only minimum price
      priceCondition = `precio_base >= ${priceMin}`;
    } else if (priceMax !== undefined) {
      // Only maximum price
      priceCondition = `precio_base <= ${priceMax}`;
    }
    
    return priceCondition;
  }

  // Generate SECOP link
  private generateSecopLink(processId: string): string {
    if (!processId) return '';
    return `${this.SECOP_WEB_URL}/${processId}`;
  }

  // Map our catalog names to how they appear in SECOP
  private mapStatusToSecop(status: string): string {
    const mapping: { [key: string]: string } = {
      'Publicado': 'Publicado',
      'Proceso en evaluación y observaciones': 'Evaluación',
      'Proceso adjudicado y celebrado': 'Adjudicado',
      'Proceso cancelado': 'Cancelado',
      'Obsoleto': 'Obsoleto'
    };
    return mapping[status] || status;
  }

  private generateProcessTypeConditions(typeName: string): string[] {
    const conditions: string[] = [];
    
    // Mapping from our names without accents to SECOP names with accents
    const secopMapping: { [key: string]: string[] } = {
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

    const nameLower = typeName.toLowerCase();
    
    // If we have defined mapping, use SECOP variants
    if (secopMapping[nameLower]) {
      secopMapping[nameLower].forEach(secopVariant => {
        conditions.push(`modalidad_de_contratacion = '${secopVariant}'`);
      });
    } else {
      // Default to exact search with our name
      conditions.push(`modalidad_de_contratacion = '${typeName}'`);
    }

    // Always include partial search for safety
    conditions.push(`lower(modalidad_de_contratacion) like '%${nameLower}%'`);

    return conditions;
  }

 private mapSecopToProcesoDto(secopData: any): ProcesoResponseDto {
  // Función helper para parsear el precio base
  const parseBasePrice = (price: any): number | undefined => {
    if (!price) return undefined;
    
    // Si es número, retornarlo directamente
    if (typeof price === 'number') return price;
    
    // Si es string, limpiarlo y convertir a número
    if (typeof price === 'string') {
      // Remover caracteres no numéricos excepto punto decimal
      const cleaned = price.replace(/[^\d.,]/g, '');
      // Reemplazar coma por punto para decimales
      const normalized = cleaned.replace(',', '.');
      const parsed = parseFloat(normalized);
      
      return isNaN(parsed) ? undefined : parsed;
    }
    
    return undefined;
  };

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
    basePrice: parseBasePrice(secopData.precio_base),
    contractingMode: secopData.modalidad_de_contratacion,
    status: secopData.estado_del_procedimiento ? 
      { id: 0, name: secopData.estado_del_procedimiento } : undefined,
    processType: secopData.modalidad_de_contratacion ? 
      { id: 0, name: secopData.modalidad_de_contratacion } : undefined,
    unspsc: secopData.codigo_principal_de_categoria ? 
      { code: secopData.codigo_principal_de_categoria, description: '' } : undefined,
    secopLink: this.generateSecopLink(secopData.id_del_proceso)
  };
}

  // Additional methods to get catalogs
  async getStatuses(): Promise<EstadoProceso[]> {
    return this.estadoProcesoRepository.find();
  }

  async getProcessTypes(): Promise<TipoProceso[]> {
    return this.tipoProcesoRepository.find();
  }
}
