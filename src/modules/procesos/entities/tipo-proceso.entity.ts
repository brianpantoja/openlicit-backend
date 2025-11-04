import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tipos_proceso')
export class TipoProceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ nullable: true })
  descripcion: string;
}
