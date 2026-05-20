import { Test } from '@nestjs/testing';
import { AuthService } from 'src/auth/auth.service';
import { UserService } from 'src/user/user.service';
import { HashService } from 'src/hash/hash.service';
import { TokenService } from 'src/token/token.service';
import { LoginDto, RegisterDto } from 'src/auth/dto/auth.dto';
import { User } from 'src/user/user.entity';
import { CreateUserData } from 'src/user/types/createUserData';
import { createMock } from '@golevelup/ts-jest';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('Auth Service', () => {
  let authService: AuthService;
  let hashService: HashService;
  let tokenService: TokenService;
  let userService: UserService;

  beforeEach(async () => {
    const authModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: TokenService, useValue: createMock<TokenService>() },
        { provide: UserService, useValue: createMock<UserService>() },
        { provide: HashService, useValue: createMock<HashService>() },
      ],
    }).compile();

    authService = authModule.get<AuthService>(AuthService);
    hashService = authModule.get<HashService>(HashService);
    tokenService = authModule.get<TokenService>(TokenService);
    userService = authModule.get<UserService>(UserService);
  });
  describe('Register', () => {
    let hashedPassword: string;
    let registerDto: RegisterDto;
    let user: User;
    let accessToken: string;
    let refreshToken: string;
    let createUserData: CreateUserData;
    beforeEach(() => {
      registerDto = {
        login: 'login',
        password: 'password',
      };
      hashedPassword = 'hashed-password';
      user = {
        login: 'user-login',
        password: 'user-hashed-password',
        userId: '12345678-1234-1234-1234-1234567890ab',
      };
      accessToken = 'accessToken';
      refreshToken = 'refreshToken';
      createUserData = {
        login: registerDto.login,
        password: hashedPassword,
      };
    });
    it('should success register', async () => {
      const spyHash = jest
        .spyOn(hashService, 'hash')
        .mockResolvedValue(hashedPassword);
      const spyCreateUser = jest
        .spyOn(userService, 'createUser')
        .mockResolvedValue(user);
      const spyGenerateAccessToken = jest
        .spyOn(tokenService, 'generateAccessToken')
        .mockReturnValue(accessToken);
      const spyGenerateRefreshToken = jest
        .spyOn(tokenService, 'generateRefreshToken')
        .mockReturnValue(refreshToken);

      await authService.register(registerDto);
      expect(spyHash).toHaveBeenCalledWith(registerDto.password);
      expect(spyCreateUser).toHaveBeenCalledWith(createUserData);
      expect(spyGenerateAccessToken).toHaveBeenCalledWith(user.userId);
      expect(spyGenerateRefreshToken).toHaveBeenCalledWith(user.userId);
    });
    it('should throw a Conflict Excepction (409) if a user with that login is arleady exist', async () => {
      jest
        .spyOn(userService, 'createUser')
        .mockRejectedValue(new ConflictException('User is arleady exist'));
      await expect(authService.register(registerDto)).rejects.toThrow();
    });
  });
  describe('Login', () => {
    let loginDto: LoginDto;
    beforeEach(() => {
      loginDto = {
        login: 'login',
        password: 'password',
      };
    });
    it('should success login', async () => {
      const user: User = {
        login: 'login',
        password: 'hashed-password',
        userId: '12345678-1234-1234-1234-1234567890ab',
      };
      const spyHash = jest
        .spyOn(hashService, 'hash')
        .mockResolvedValue('hashed-password');
      const spyGenerateAccessToken = jest
        .spyOn(tokenService, 'generateAccessToken')
        .mockReturnValue('accessToken');
      const spyGenerateRefreshToken = jest
        .spyOn(tokenService, 'generateRefreshToken')
        .mockReturnValue('refreshToken');
      const spyLoginUser = jest
        .spyOn(userService, 'loginUser')
        .mockResolvedValue(user);

      const returned = await authService.login(loginDto);

      expect(returned).toEqual({
        accessToken: 'accessToken',
        refreshToken: 'refreshToken',
      });

      expect(spyHash).toHaveBeenCalledTimes(1);
      expect(spyGenerateAccessToken).toHaveBeenCalledTimes(1);
      expect(spyGenerateRefreshToken).toHaveBeenCalledTimes(1);
      expect(spyLoginUser).toHaveBeenCalledTimes(1);
    });
    it('should throw a Unauthorized Exception', async () => {
      const spyHash = jest
        .spyOn(hashService, 'hash')
        .mockResolvedValue('hashed-password');
      const spyGenerateAccessToken = jest
        .spyOn(tokenService, 'generateAccessToken')
        .mockReturnValue('accessToken');
      const spyGenerateRefreshToken = jest
        .spyOn(tokenService, 'generateRefreshToken')
        .mockReturnValue('refreshToken');
      const spyLoginUser = jest
        .spyOn(userService, 'loginUser')
        .mockRejectedValue(new UnauthorizedException());

      await expect(authService.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );

      expect(spyHash).toHaveBeenCalledTimes(1);
      expect(spyLoginUser).toHaveBeenCalledTimes(1);
      expect(spyGenerateAccessToken).toHaveBeenCalledTimes(0);
      expect(spyGenerateRefreshToken).toHaveBeenCalledTimes(0);
    });
  });
});
