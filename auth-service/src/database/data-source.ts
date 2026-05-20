import { DataSource } from 'typeorm';
// import { User } from '../user/user.entity';
import 'dotenv/config';

const AUTH_DB_HOST = process.env.AUTH_DB_HOST;
const AUTH_DB_PORT = process.env.AUTH_DB_PORT;
const AUTH_DB_USERNAME = process.env.AUTH_DB_USERNAME;
const AUTH_DB_PASSWORD = process.env.AUTH_DB_PASSWORD;
const AUTH_DB_DATABASE = process.env.AUTH_DB_DATABASE;

console.log(
  AUTH_DB_HOST,
  AUTH_DB_DATABASE,
  AUTH_DB_PASSWORD,
  AUTH_DB_PORT,
  AUTH_DB_USERNAME,
);

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: AUTH_DB_HOST,
  port: Number(AUTH_DB_PORT),
  username: AUTH_DB_USERNAME,
  password: AUTH_DB_PASSWORD,
  database: AUTH_DB_DATABASE,
  entities: [__dirname + '/../**/*.entity{.js,.ts}'],
  migrations: [__dirname + '/../**/*-migrations{.js,.ts}'],
});
