import { Repository } from 'typeorm';
import { CreateUserData, LoginUserData } from 'src/user/types/createUserData';
import { UserService } from 'src/user/user.service';
import { User } from 'src/user/user.entity';
import { Test } from '@nestjs/testing';
import { createMock } from '@golevelup/ts-jest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('User Service', () => {
  let userService: UserService;
  let userRepository: Repository<User>;

  beforeEach(async () => {
    const userModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: createMock<Repository<User>>(),
        },
      ],
    }).compile();

    userService = userModule.get<UserService>(UserService);
    userRepository = userModule.get<Repository<User>>(getRepositoryToken(User));
  });
  describe('Create user', () => {
    let createUserData: CreateUserData;
    beforeEach(() => {
      createUserData = {
        login: 'login',
        password: 'password',
      };
    });
    it('should create user and return it', async () => {
      const user: User = {
        login: 'login',
        password: 'password',
        userId: '1234568-1234-1234-1234-1234567890ab',
      };
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      jest.spyOn(userRepository, 'create').mockReturnValue(user);
      jest.spyOn(userRepository, 'save').mockResolvedValue(user);
      const returnedUser = await userService.createUser(createUserData);
      expect(returnedUser).toEqual({
        login: 'login',
        password: 'password',
        userId: '1234568-1234-1234-1234-1234567890ab',
      });
    });
    it('should throw conflict error', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue({
        login: 'login',
        password: 'password',
        userId: '12345678-1234-1234-1234-1234567890ab',
      });
      await expect(userService.createUser(createUserData)).rejects.toThrow(
        ConflictException,
      );
    });
  });
  describe('Find User', () => {
    let loginUserData: LoginUserData;
    beforeEach(() => {
      loginUserData = {
        login: 'login',
        password: 'password',
      };
    });
    it('Should find user', async () => {
      const user: User = {
        login: 'login',
        password: 'password',
        userId: '12345678-1234-1234-1234-1234567890ab',
      };
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(user);
      await expect(userService.loginUser(loginUserData)).resolves.toEqual(user);
    });
    it('Should not find user', async () => {
      jest.spyOn(userRepository, 'findOne').mockResolvedValue(null);
      await expect(userService.loginUser(loginUserData)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
