import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type TrackStatus = 'processing' | 'ready';

@Entity('tracks')
export class TrackEntity {
  @PrimaryGeneratedColumn('uuid')
  trackId: string;

  @Column({ length: 32 })
  title: string;

  @Column('uuid')
  creatorId: string;

  @Column({ nullable: true })
  creatorUsername: string;

  @Column({ type: 'numeric', default: 0 })
  duration: number;

  @Column({ default: 'processing' })
  status: TrackStatus;

  @Column()
  originalName: string;

  @Column()
  mimeType: string;

  @Column({ type: 'integer' })
  size: number;

  @Column()
  storagePath: string;

  @Column()
  bucketName: string;

  @Column()
  objectPrefix: string;

  @Column()
  manifestObjectKey: string;

  @Column()
  manifestUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
