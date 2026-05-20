import { DataSource } from 'typeorm';
// import { User } from '../user/user.entity';
import 'dotenv/config';

const PROFILES_DB_HOST = process.env.PROFILES_DB_HOST;
const PROFILES_DB_PORT = process.env.PROFILES_DB_PORT;
const PROFILES_DB_USERNAME = process.env.PROFILES_DB_USERNAME;
const PROFILES_DB_PASSWORD = process.env.PROFILES_DB_PASSWORD;
const PROFILES_DB_DATABASE = process.env.PROFILES_DB_DATABASE;

console.log(
  PROFILES_DB_HOST,
  PROFILES_DB_DATABASE,
  PROFILES_DB_PASSWORD,
  PROFILES_DB_PORT,
  PROFILES_DB_USERNAME,
);

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: PROFILES_DB_HOST,
  port: Number(PROFILES_DB_PORT),
  username: PROFILES_DB_USERNAME,
  password: PROFILES_DB_PASSWORD,
  database: PROFILES_DB_DATABASE,
  entities: [__dirname + '/../**/*.entity.js'],
  migrationsRun: true,
  // migrations: [__dirname + '/../**/*-migrations{.js,.ts}'],
  // synchronize: true,
});
