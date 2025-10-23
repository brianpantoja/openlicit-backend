import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_documents')
export class CompanyDocuments {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rut_url', nullable: true })
  rutUrl: string;

  @Column({ name: 'camara_comercio_url', nullable: true })
  camaraComercioUrl: string;

  @Column({ name: 'cedula_representante_url', nullable: true })
  cedulaRepresentanteUrl: string;

  @OneToOne(() => Company, (company) => company.documents)
  company: Company;
}
