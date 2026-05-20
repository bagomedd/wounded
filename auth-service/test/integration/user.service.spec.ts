import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import {
  CreateUserData,
  LoginUserData,
} from 'src/user/types/createUserData.ts';
import { User } from 'src/user/user.entity.ts';
import { UserService } from 'src/user/user.service.ts';
import { Repository } from 'typeorm';

describe('User service integration test', () => {
  let userRepository: Repository<User>;
  let userService: UserService;
  beforeEach(async () => {
    const userModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: 'localhost',
          port: 7102,
          username: 'admin',
          password: 'password',
          database: 'auth-test',
          entities: [User],
          migrations: ['src/database/migrations/*.ts'],
        }),
        TypeOrmModule.forFeature([User]),
      ],
      providers: [UserService],
    }).compile();
    userService = userModule.get<UserService>(UserService);
    userRepository = userModule.get<Repository<User>>(getRepositoryToken(User));
  });
  describe('Create user', () => {
    let createUserData: CreateUserData;
    beforeEach(async () => {
      await userRepository.clear();

      createUserData = {
        login: 'login',
        password: 'password',
      };
    });
    afterEach(async () => {
      await userRepository.clear();
    });
    it('should success create user', async () => {
      await userService.createUser(createUserData);
    });
    it('should throw conflict exception', async () => {
      await userService.createUser(createUserData);
      await expect(userService.createUser(createUserData)).rejects.toThrow(
        ConflictException,
      );
    });
  });
  describe('Login user', () => {
    let loginUserData: LoginUserData;
    beforeEach(async () => {
      await userRepository.clear();

      loginUserData = {
        login: 'login',
        password: 'password',
      };
    });
    afterEach(async () => {
      await userRepository.clear();
    });
    it('should success login user ', async () => {
      await userRepository.save(loginUserData);

      await userService.loginUser(loginUserData);
    });

    it('should throw error - user does not exist ', async () => {
      await expect(userService.loginUser(loginUserData)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
