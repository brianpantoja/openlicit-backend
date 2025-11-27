import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';
import { CompanyDocuments } from './company-documents.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_name' })
  companyName: string;

  @Column({ unique: true })
  nit: string;

  @Column({ name: 'company_type' })
  companyType: string;

  @Column({
    name: 'proponent_type',
    type: 'enum',
    enum: ['natural', 'juridica'],
    default: 'juridica',
  })
  proponentType: 'natural' | 'juridica';

  @Column({ type: 'date', name: 'constitution_date' })
  constitutionDate: Date;

  @Column({ name: 'years_of_experience', nullable: true })
  yearsOfExperience: number;

  @Column({ name: 'company_email' })
  companyEmail: string;

  @Column()
  phone: string;

  @Column({ name: 'legal_representative' })
  legalManager: string;

  @Column()
  department: string;

  @Column()
  municipality: string;

  @Column()
  sector: string;

  @Column({ name: 'unspsc_codes', type: 'simple-array', nullable: true })
  unspscCodes: string[]; // Códigos UNSPSC específicos de la empresa

  @Column({
    name: 'contract_specializations',
    type: 'simple-array',
    nullable: true,
  })
  contractSpecializations: string[]; // Tipos de contrato especializados

  @Column({ name: 'operating_regions', type: 'simple-array', nullable: true })
  operatingRegions: string[]; // Regiones donde opera

  @Column({
    name: 'financial_capacity',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  financialCapacity: number; // Capacidad económica máxima

  @Column({ name: 'employee_count', nullable: true })
  employeeCount: number; // Número de empleados

  @Column({
    name: 'annual_revenue',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  annualRevenue: number; // Ingresos anuales

  @Column({ name: 'previous_contracts_count', nullable: true })
  previousContractsCount: number; // Número de contratos anteriores

  @Column({
    name: 'max_contract_value',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  maxContractValue: number; // Valor máximo de contrato que puede manejar
  @Column({
    name: 'documents_checklist',
    type: 'json',
    nullable: true,
  })
  documentsChecklist: Record<string, boolean>;
  @Column({ default: 'Pendiente' })
  status: 'Pendiente' | 'En progreso' | 'Completado';

  @OneToOne(() => User, (user) => user.company)
  @JoinColumn()
  owner: User;

  @OneToOne(() => CompanyDocuments, (docs) => docs.company, {
    cascade: true,
    eager: true,
  })
  @JoinColumn()
  documents: CompanyDocuments;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
