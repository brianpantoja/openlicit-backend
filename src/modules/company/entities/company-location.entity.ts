import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_locations')
export class CompanyLocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
<<<<<<< HEAD
  department: string;

  @Column()
  municipality: string;

  @Column({ type: 'bigint', name: 'min_cuantia' })
  minAmount: number;

  @Column({ type: 'bigint', name: 'max_cuantia' })
  maxAmount: number;
=======
  departamento: string;

  @Column()
  municipio: string;

  @Column({ type: 'bigint', name: 'min_cuantia' })
  minCuantia: number;

  @Column({ type: 'bigint', name: 'max_cuantia' })
  maxCuantia: number;
>>>>>>> main

  @OneToOne(() => Company, (company) => company.location)
  company: Company;
}
