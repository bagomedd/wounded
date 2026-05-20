import request from 'supertest';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AuthModule } from 'src/auth';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { LoginDto, RegisterDto } from 'src/auth/dto/auth.dto';
import { AppDataSource } from 'src/database/data-source';
import { Repository } from 'typeorm';
import { User } from 'src/user/user.entity';
import { Tokens } from 'src/auth/dto/tokens.dto';

describe('e2e test for auth controller', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.local',
        }),
        TypeOrmModule.forRoot(AppDataSource.options),
        AuthModule,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    userRepository = moduleRef.get(getRepositoryToken(User));
    await app.init();
  });

  describe('register', () => {
    beforeEach(async () => {
      await userRepository.clear();
    });

    it('should return Created (201) with valid tokens', async () => {
      const data: RegisterDto = { login: 'login', password: 'password' };
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(201)
        .expect((res) => {
          const tokens = res.body as Tokens;
          expect(tokens.accessToken).toBeDefined();
          expect(tokens.refreshToken).toBeDefined();
          expect(tokens.accessToken.split('.')).toHaveLength(3);
          expect(tokens.refreshToken.split('.')).toHaveLength(3);
        });
    });

    it('should return Bad Request (400) if body is empty', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({})
        .expect(400);
    });

    it('should return Conflict (409) on duplicate registration', async () => {
      const data: RegisterDto = { login: 'login', password: 'password' };
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(201);
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(409);
    });

    it('should return Bad Request (400) if login/password are empty', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ login: '', password: '' })
        .expect(400);
    });
  });

  describe('login', () => {
    beforeEach(async () => {
      await userRepository.clear();
    });

    it('should return Bad Request (400) if body is empty', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({})
        .expect(400);
    });

    it('should return Unauthorized (401) on wrong password', async () => {
      const data: LoginDto = { login: 'login', password: 'password' };
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(201);

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ login: 'login', password: 'wrong' })
        .expect(401);
    });

    it('should return Unauthorized (401) if user does not exist', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ login: 'unknown', password: 'password' })
        .expect(401);
    });
  });

  describe('refresh', () => {
    beforeEach(async () => {
      await userRepository.clear();
    });

    it('should return OK (200) with new tokens', async () => {
      const data: LoginDto = { login: 'login', password: 'password' };
      const registerRes = await request(app.getHttpServer())
        .post('/auth/register')
        .send(data)
        .expect(201);

      const refreshToken = (registerRes.body as Tokens).refreshToken;
      await request(app.getHttpServer())
        .get('/auth/refresh')
        .set('Authorization', `Bearer ${refreshToken}`)
        .expect(200)
        .expect((res) => {
          const tokens = res.body as Tokens;
          expect(tokens.accessToken).toBeDefined();
          expect(tokens.refreshToken).toBeDefined();
        });
    });

    it('should return Unauthorized (401) if Authorization header is empty', async () => {
      await request(app.getHttpServer())
        .get('/auth/refresh')
        .set('Authorization', '')
        .expect(401);
    });

    it('should return Unauthorized (401) if token is invalid', async () => {
      await request(app.getHttpServer())
        .get('/auth/refresh')
        .set('Authorization', 'Bearer invalidtoken')
        .expect(401);
    });

    it('should return Bad Request (401) if Authorization header is malformed', async () => {
      await request(app.getHttpServer())
        .get('/auth/refresh')
        .set('Authorization', 'Token sometoken')
        .expect(401);
    });
  });
});
