import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity()
export class ProfileEntity {
  @PrimaryColumn('uuid', { unique: true })
  userId: string;

  @Column()
  username: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;
}
