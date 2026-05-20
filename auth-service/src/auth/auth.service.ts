import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { TokenService } from 'src/token/token.service';
import { HashService } from 'src/hash/hash.service';
import { Tokens } from './dto/tokens.dto';
import { UserService } from 'src/user/user.service';
import {
  LoginUserData,
  type CreateUserData,
} from 'src/user/types/createUserData';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly hashService: HashService,
    private readonly tokenService: TokenService,
  ) {}
  async register(registerDto: RegisterDto): Promise<Tokens> {
    const hashedPassword = await this.hashService.hash(registerDto.password);
    const createUserData: CreateUserData = {
      login: registerDto.login,
      password: hashedPassword,
    };
    const createdUser = await this.userService.createUser(createUserData);
    const accessToken = this.tokenService.generateAccessToken(
      createdUser.userId,
    );
    const refreshToken = this.tokenService.generateRefreshToken(
      createdUser.userId,
    );
    return { accessToken, refreshToken };
  }
  async login(loginDto: LoginDto): Promise<Tokens> {
    const hashedPassword = await this.hashService.hash(loginDto.password);
    const loginUserData: LoginUserData = {
      login: loginDto.login,
      password: hashedPassword,
    };
    const user = await this.userService.loginUser(loginUserData);
    const accessToken = this.tokenService.generateAccessToken(user.userId);
    const refreshToken = this.tokenService.generateRefreshToken(user.userId);
    return { accessToken, refreshToken };
  }

  refresh(authHeader: string): Tokens {
    if (!authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Invalid token');
    }
    const refreshToken = authHeader.slice(7);

    const accessToken = this.tokenService.refreshAccessToken(refreshToken);
    const tokens: Tokens = {
      accessToken,
      refreshToken,
    };
    return tokens;
  }
}
