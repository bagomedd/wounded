import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          host: config.get('AUTH_DB_HOST'),
          port: config.get('AUTH_DB_PORT'),
          username: config.get('AUTH_DB_USERNAME'),
          password: config.get('AUTH_DB_PASSWORD'),
          database: config.get('AUTH_DB_DATABASE'),
          entities: [__dirname + '/../**/*.entity.js'],
          autoLoadEntities: true,
        } as PostgresConnectionOptions;
      },
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
  ],
})
export class AppModule {}
