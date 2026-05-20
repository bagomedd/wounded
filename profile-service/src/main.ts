import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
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
  // app.useGlobalPipes(new ValidationPipe());
  await app.listen(process.env.PORT ?? 7003);
  console.log('Porifle service started at 7003');
}
bootstrap();
