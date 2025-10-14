// src/modules/company/company.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from 'src/modules/users/user.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  // Campos principales
  @Column()
  name: string;

  @Column()
  sector: string;

  @Column({ nullable: true })
  nit: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  razonSocial: string;

  @Column({ nullable: true })
  identificadorTributario: string;

  @Column({ nullable: true })
  tipoEmpresa: string;

  @Column({ type: 'date', nullable: true })
  fechaConstitucion: Date;

  @Column()
  city: string;

  @Column()
  municipality: string;

  @Column()
  tipoDocumento: string;

  @Column()
  numeroDocumento: string;

  @Column({ nullable: true })
  digitoVerificacion: string;

  @Column()
  documentoCompleto: string; 

  // Cuantías editables
  @Column({ type: 'bigint', nullable: true })
  minContractValue: number;

  @Column({ type: 'bigint', nullable: true })
  maxContractValue: number;


  // Relación con usuario
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column()
  ownerId: number;
}
