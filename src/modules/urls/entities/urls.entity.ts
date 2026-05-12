import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  PrimaryColumn,
} from 'typeorm';

@Entity({ name: 'urls' })
export class Url {
  @PrimaryColumn('uuid')
  @Generated('uuid')
  uuid: string;

  @Column({ name: 'long_url', length: 2048, unique: true })
  longUrl: string;

  @Index()
  @Column({ name: 'short_url', length: 16, unique: true })
  shortUrl: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
