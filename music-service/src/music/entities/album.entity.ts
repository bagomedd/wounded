import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('albums')
export class AlbumEntity {
  @PrimaryGeneratedColumn('uuid')
  albumId: string;

  @Column({ length: 64 })
  title: string;

  @Column({ type: 'varchar', length: 256, nullable: true })
  description: string | null;

  @Column('uuid')
  creatorId: string;

  @Column('simple-array', { default: '' })
  trackIds: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
