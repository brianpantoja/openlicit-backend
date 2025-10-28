import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_documents')
export class CompanyDocuments {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rut_url', nullable: true })
  rutUrl: string;

  @Column({ name: 'chamber_commerce_url', nullable: true })
  chamberCommerceUrl: string;

  @Column({ name: 'manager_id_url', nullable: true })
  legalManagerUrl: string;

  @OneToOne(() => Company, (company) => company.documents)
  company: Company;
}
