export class LicitacionDto {
  id: string;                     // id_del_proceso
  referencia: string;              // referencia_del_proceso
  entidad: string;                 // entidad
  nitEntidad: string;              // nit_entidad
  departamento: string;            // departamento_entidad
  municipio: string;               // ciudad_entidad
  objeto: string;                  // nombre_del_procedimiento
  detalle: string;                 // descripci_n_del_procedimiento
  modalidad: string;               // modalidad_de_contratacion
  tipoContrato: string;            // tipo_de_contrato
  valor: number | null;            // precio_base (convertir a number)
  estado: string;                  // estado_del_procedimiento
  fechaPublicacion: string;        // fecha_de_publicacion_del
  urlProceso: string;              // urlproceso.url
  urlSecop: string;                // "https://community.secop.gov.co/"
  documentos?: any; 
  sector?: string;
}
