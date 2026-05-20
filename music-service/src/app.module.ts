import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { MusicModule } from './music/music.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          host: config.get('MUSIC_DB_HOST'),
          port: config.get('MUSIC_DB_PORT'),
          username: config.get('MUSIC_DB_USERNAME'),
          password: config.get('MUSIC_DB_PASSWORD'),
          database: config.get('MUSIC_DB_DATABASE'),
          autoLoadEntities: true,
        } as PostgresConnectionOptions;
      },
    }),
    AuthModule,
    MusicModule,
  ],
})
export class AppModule {}
