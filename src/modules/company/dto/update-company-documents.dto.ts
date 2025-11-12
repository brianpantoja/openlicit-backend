// src/modules/company/dto/update-company-documents.dto.ts
export class UpdateCompanyDocumentsDto {
  // Documentos Legales
  legalDocument1?: Express.Multer.File[];
  legalDocument2?: Express.Multer.File[];
  legalDocument3?: Express.Multer.File[];

  // Documentos Financieros
  financialDocument1?: Express.Multer.File[];
  financialDocument2?: Express.Multer.File[];
  financialDocument3?: Express.Multer.File[];

  // Documentos Técnicos
  technicalDocument1?: Express.Multer.File[];
  technicalDocument2?: Express.Multer.File[];
  technicalDocument3?: Express.Multer.File[];
}
