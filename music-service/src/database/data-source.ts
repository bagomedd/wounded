import { DataSource } from 'typeorm';
import 'dotenv/config';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.MUSIC_DB_HOST,
  port: Number(process.env.MUSIC_DB_PORT),
  username: process.env.MUSIC_DB_USERNAME,
  password: process.env.MUSIC_DB_PASSWORD,
  database: process.env.MUSIC_DB_DATABASE,
  entities: [__dirname + '/../**/*.entity{.js,.ts}'],
  migrations: [__dirname + '/../**/*-migrations{.js,.ts}'],
});
