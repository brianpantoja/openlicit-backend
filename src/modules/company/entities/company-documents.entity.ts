// src/modules/company/entities/company-documents.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_documents')
export class CompanyDocuments {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // DOCUMENTOS LEGALES (3 campos)
  @Column({ name: 'legal_document_1_url', nullable: true })
  legalDocument1Url: string;

  @Column({ name: 'legal_document_2_url', nullable: true })
  legalDocument2Url: string;

  @Column({ name: 'legal_document_3_url', nullable: true })
  legalDocument3Url: string;

  // DOCUMENTOS FINANCIEROS (3 campos)
  @Column({ name: 'financial_document_1_url', nullable: true })
  financialDocument1Url: string;

  @Column({ name: 'financial_document_2_url', nullable: true })
  financialDocument2Url: string;

  @Column({ name: 'financial_document_3_url', nullable: true })
  financialDocument3Url: string;

  //DOCUMENTOS TÉCNICOS (3 campos)
  @Column({ name: 'technical_document_1_url', nullable: true })
  technicalDocument1Url: string;

  @Column({ name: 'technical_document_2_url', nullable: true })
  technicalDocument2Url: string;

  @Column({ name: 'technical_document_3_url', nullable: true })
  technicalDocument3Url: string;

  @OneToOne(() => Company, (company) => company.documents)
  company: Company;
}
