// src/modules/licitaciones/dto/licitacion.dto.ts
export class LicitacionDto {
  // Identificación
  id: string;                    // id_del_proceso
  reference: string;             // referencia_del_proceso
  entity: string;                // entidad
  entityNit: string;             // nit_entidad
  entityCode: string;            // codigo_entidad
  
  // Ubicación
  department: string;            // departamento_entidad
  municipality: string;          // ciudad_entidad
  entityOrder: string;           // ordenentidad
  pciCode: string;               // codigo_pci
  
  // Descripción
  name: string;                  // nombre_del_procedimiento
  description: string;           // descripci_n_del_procedimiento
  phase: string;                 // fase
  modality: string;              // modalidad_de_contratacion
  contractType: string;          // tipo_de_contrato
  contractSubtype: string;       // subtipo_de_contrato
  
  // Valores y duración
  basePrice: number | null;      // precio_base
  duration: number | null;       // duracion
  durationUnit: string;          // unidad_de_duracion
  
  // Fechas
  publicationDate: string;       // fecha_de_publicacion_del
  lastPublicationDate: string;   // fecha_de_ultima_publicaci
  receptionDate: string;         // fecha_de_recepcion_de
  openingDate: string;           // fecha_de_apertura_de_respuesta
  
  // Estados
  procedureStatus: string;       // estado_del_procedimiento
  summaryStatus: string;         // estado_resumen 
  openingStatus: string;         // estado_de_apertura_del_proceso
  awarded: string;               // adjudicado
  
  // Categorización
  mainCategoryCode: string;      // codigo_principal_de_categoria
  additionalCategories: string;  // categorias_adicionales
  
  // URLs
  processUrl: string;            // urlproceso.url
  secopUrl: string;              // URL fija
  
  // Sectorización (calculado)
  sector: string;
  subsector?: string;
  
  // Compatibilidad (para empresa)
  compatibility?: number;
  
  // Metadata
  views: number;                 // visualizaciones_del
  responses: number;             // respuestas_al_procedimiento
  uniqueSuppliers: number;       // proveedores_unicos_con
}

export class LicitacionFiltersDto {
  department?: string;
  municipality?: string;
  minAmount?: number;
  maxAmount?: number;
  status?: string;              // estado_del_procedimiento
  summaryStatus?: string;       // estado_resumen (activas/cerradas)
  modality?: string;
  contractType?: string;
  sector?: string;
  page?: number;
  limit?: number;
  companyId?: string;
}

export class LicitacionResponseDto {
  total: number;
  page: number;
  limit: number;
  processes: LicitacionDto[];
  appliedFilters: Partial<LicitacionFiltersDto>;
  averageCompatibility?: number;
}
