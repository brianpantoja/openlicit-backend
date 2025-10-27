import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Company } from './company.entity';

@Entity('company_sectors')
export class CompanySector {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sector: string;

  @Column({ nullable: true })
  subsector: string;

  @Column({ nullable: true })
<<<<<<< HEAD
  activity: string;
=======
  actividad: string;
>>>>>>> main

  @ManyToOne(() => Company, (company) => company.sectors)
  company: Company;
}
