import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tipos_proceso')
export class TipoProceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
