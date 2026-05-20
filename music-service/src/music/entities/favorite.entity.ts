import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

@Entity('favorites')
@Unique(['userId', 'trackId'])
export class FavoriteEntity {
  @PrimaryGeneratedColumn('uuid')
  favoriteId: string;

  @Column('uuid')
  userId: string;

  @Column('uuid')
  trackId: string;

  @CreateDateColumn()
  createdAt: Date;
}
