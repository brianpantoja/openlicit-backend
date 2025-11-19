import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('unspsc_codes')
export class UnspscCode {
  @PrimaryColumn()
  codigo: string;

  @Column()
  descripcion: string;

  @Column({ nullable: true })
  segmento: string;

  @Column({ nullable: true })
  familia: string;

  @Column({ nullable: true })
  clase: string;

  @Column({ nullable: true })
  producto: string;
}
