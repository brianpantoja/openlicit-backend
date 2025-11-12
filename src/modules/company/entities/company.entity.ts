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
