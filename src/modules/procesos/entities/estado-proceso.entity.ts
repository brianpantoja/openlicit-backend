import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('estados_proceso')
export class EstadoProceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  descripcion: string;
}
