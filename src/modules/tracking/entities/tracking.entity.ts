// src/modules/tracking/entities/tracking.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/user.entity';

export enum TrackingStatus {
  ACTIVE = 'active',
  FINISHED = 'finished',
  ARCHIVED = 'archived',
}

@Entity('trackings')
export class Tracking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'process_id' })
  processId: string;

  @Column({ name: 'process_data', type: 'jsonb', nullable: true })
  processData?: any;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'is_favorite', default: false })
  isFavorite: boolean;

  @Column({ name: 'personal_notes', type: 'text', nullable: true })
  personalNotes: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TrackingStatus,
    default: TrackingStatus.ACTIVE,
  })
  status: TrackingStatus;
}
