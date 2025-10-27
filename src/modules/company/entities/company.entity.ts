import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import { User } from '../../users/user.entity'; // Asegúrate de importar tu entity User
import { CompanyLocation } from './company-location.entity';
import { CompanyDocuments } from './company-documents.entity';
import { CompanySector } from './company-sector.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  nit: string;

<<<<<<< HEAD
  @Column({ name: 'company_type' })
  companyType: string;

  @Column({ type: 'date', name: 'constitution_date' })
  constitutionDate: Date;

  @Column({ name: 'company_email' })
  companyEmail: string;

  @Column()
  phone: string;

  @Column({ name: 'legal_representative' })
  legalManager: string;
=======
  @Column({ name: 'tipo_empresa' })
  tipoEmpresa: string;

  @Column({ type: 'date', name: 'fecha_constitucion' })
  fechaConstitucion: Date;

  @Column({ name: 'correo_empresarial' })
  correoEmpresarial: string;

  @Column()
  telefono: string;

  @Column({ name: 'representante_legal' })
  representanteLegal: string;
>>>>>>> main

  @Column({ default: 'Pendiente' })
  status: 'Pendiente' | 'En progreso' | 'Completado';

  // Relación con el propietario
  @OneToOne(() => User, (user) => user.company, { eager: true })
  @JoinColumn() // importante, define la columna ownerId en companies
  owner: User;

  @OneToOne(() => CompanyLocation, (loc) => loc.company, { cascade: true })
  @JoinColumn()
  location: CompanyLocation;

  @OneToOne(() => CompanyDocuments, (docs) => docs.company, { cascade: true })
  @JoinColumn()
  documents: CompanyDocuments;

  @OneToMany(() => CompanySector, (sector) => sector.company, { cascade: true })
  sectors: CompanySector[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
