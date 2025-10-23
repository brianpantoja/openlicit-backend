import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_locations')
export class CompanyLocation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  departamento: string;

  @Column()
  municipio: string;

  @Column({ type: 'bigint', name: 'min_cuantia' })
  minCuantia: number;

  @Column({ type: 'bigint', name: 'max_cuantia' })
  maxCuantia: number;

  @OneToOne(() => Company, (company) => company.location)
  company: Company;
}
