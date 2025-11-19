import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_documents')
export class CompanyDocuments {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Documentos Legales
  @Column({ name: 'legal_document_1_url', nullable: true })
  legalDocument1Url: string;

  @Column({ name: 'legal_document_2_url', nullable: true })
  legalDocument2Url: string;

  @Column({ name: 'legal_document_3_url', nullable: true })
  legalDocument3Url: string;

  // Documentos Financieros
  @Column({ name: 'financial_document_1_url', nullable: true })
  financialDocument1Url: string;

  @Column({ name: 'financial_document_2_url', nullable: true })
  financialDocument2Url: string;

  @Column({ name: 'financial_document_3_url', nullable: true })
  financialDocument3Url: string;

  // Documentos Técnicos
  @Column({ name: 'technical_document_1_url', nullable: true })
  technicalDocument1Url: string;

  @Column({ name: 'technical_document_2_url', nullable: true })
  technicalDocument2Url: string;

  @Column({ name: 'technical_document_3_url', nullable: true })
  technicalDocument3Url: string;

  // ✅ NUEVOS: Documentos específicos por experiencia
  @Column({ name: 'experience_certificates_url', nullable: true })
  experienceCertificatesUrl: string;

  @Column({ name: 'financial_statements_url', nullable: true })
  financialStatementsUrl: string;

  @Column({ name: 'tax_certificates_url', nullable: true })
  taxCertificatesUrl: string;

  @OneToOne(() => Company, (company) => company.documents)
  company: Company;
}
