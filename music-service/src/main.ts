import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { mkdir } from 'fs/promises';

async function bootstrap() {
  await mkdir(process.env.MUSIC_TMP_PATH ?? 'tmp/uploads', { recursive: true });
  await mkdir(process.env.MUSIC_DASH_TMP_PATH ?? 'tmp/dash', {
    recursive: true,
  });

  const app = await NestFactory.create(AppModule);
  // app.enableCors({
  //   origin: true,
  //   credentials: true,
  //   methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  //   allowedHeaders: ['Content-Type', 'Authorization', 'accessToken'],
  // });
  app.enableCors({
    origin: 'http://localhost:3000',
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  await app.listen(process.env.PORT ?? 7004);
  console.log('Music service started');
}
void bootstrap();
