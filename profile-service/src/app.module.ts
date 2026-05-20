import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions.js';
import { ProfileModule } from './profile/profile.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          host: config.get('PROFILES_DB_HOST'),
          port: config.get('PROFILES_DB_PORT'),
          username: config.get('PROFILES_DB_USERNAME'),
          password: config.get('PROFILES_DB_PASSWORD'),
          database: config.get('PROFILES_DB_DATABASE'),
          autoLoadEntities: true,
          synchronize: true,
        } as PostgresConnectionOptions;
      },
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ProfileModule,
    AuthModule,
  ],
})
export class AppModule {}
