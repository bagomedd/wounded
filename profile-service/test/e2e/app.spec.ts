import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { v4 as uuid } from 'uuid';
import type { Server } from 'http';

import { AppModule } from '../../src/app.module';
import { ProfileEntity } from '../../src/profile/profile.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';

function generateToken(userId: string): string {
  const jwtService = new JwtService();
  const tokenPayload = {
    sub: userId,
    type: 'access',
  };

  return jwtService.sign(tokenPayload, {
    issuer: 'auth-service',
    expiresIn: '15m',
    secret: 'secret',
    algorithm: 'HS256',
  });
}

describe('Profile E2E', () => {
  let app: INestApplication;
  let repo: Repository<ProfileEntity>;
  let server: Server;

  const userId = uuid();
  const token = (id: string) => {
    console.log(id);
    console.log(`Bearer ${generateToken(id)}`);
    return `Bearer ${generateToken(id)}`;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    server = app.getHttpServer() as Server;

    repo = moduleRef.get<Repository<ProfileEntity>>(
      getRepositoryToken(ProfileEntity),
    );
  });

  afterAll(async () => {
    await repo.clear();
    await app.close();
  });

  beforeEach(async () => {
    await repo.clear();
  });

  it('should reject request without token', async () => {
    await request(server).get('/profiles/me').expect(401);
  });

  it('should reject invalid token', async () => {
    await request(server)
      .get('/profiles/me')
      .set('Authorization', 'Bearer invalid')
      .expect(401);
  });

  it('should create, get, update and delete profile (full flow)', async () => {
    const authHeader = token(userId);

    await request(server)
      .post('/profiles')
      .set('Authorization', authHeader)
      .send({
        username: 'test-user',
        description: 'hello',
      })
      .expect(201);

    const created = await repo.findOne({
      where: { userId },
    });

    expect(created).not.toBeNull();
    expect(created?.username).toBe('test-user');

    const meRes = await request(server)
      .get('/profiles/me')
      .set('Authorization', authHeader)
      .expect(200);

    expect((meRes.body as { userId: string }).userId).toBe(userId);

    await request(server)
      .patch('/profiles/me')
      .set('Authorization', authHeader)
      .send({
        username: 'updated-user',
      })
      .expect(200);

    const updated = await repo.findOne({
      where: { userId },
    });

    expect(updated?.username).toBe('updated-user');

    await request(server)
      .delete('/profiles/me')
      .set('Authorization', authHeader)
      .expect(200);

    const deleted = await repo.findOne({
      where: { userId },
    });

    expect(deleted).toBeNull();
  });
});
