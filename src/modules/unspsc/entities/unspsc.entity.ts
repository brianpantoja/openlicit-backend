// src/modules/unspsc/entities/unspsc.entity.ts
import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';

@Entity('unspsc_codes')
export class Unspsc {
  @PrimaryColumn()
  code: string;

  @Column()
  name: string;

  @Column()
  level: 'segment' | 'family' | 'class' | 'commodity';

  // Relación con parent - usar lazy loading para evitar circular dependency
  @ManyToOne(() => Unspsc, (unspsc) => unspsc.children, {
    nullable: true,
    createForeignKeyConstraints: false, // ← EVITA PROBLEMAS DE FK
  })
  parent: Unspsc;

  @Column({ nullable: true })
  @Index()
  parentCode: string;

  // Relación con children
  @OneToMany(() => Unspsc, (unspsc) => unspsc.parent)
  children: Unspsc[];

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
