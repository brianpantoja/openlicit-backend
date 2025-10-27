import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_documents')
export class CompanyDocuments {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rut_url', nullable: true })
  rutUrl: string;

<<<<<<< HEAD
  @Column({ name: 'chamber_commerce_url', nullable: true })
  chamberCommerceUrl: string;

  @Column({ name: 'manager_id_url', nullable: true })
  legalManagerUrl: string;
=======
  @Column({ name: 'camara_comercio_url', nullable: true })
  camaraComercioUrl: string;

  @Column({ name: 'cedula_representante_url', nullable: true })
  cedulaRepresentanteUrl: string;
>>>>>>> main

  @OneToOne(() => Company, (company) => company.documents)
  company: Company;
}
