import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('estados_proceso')
export class EstadoProceso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;
}
