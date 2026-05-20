import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload, TokenType } from './tokenTypes';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}
  generateToken(userId: string, tokenType: TokenType): string {
    const tokenPayload: TokenPayload = {
      sub: userId,
      type: tokenType,
    };

    switch (tokenType) {
      case 'access': {
        return this.jwtService.sign(tokenPayload, {
          issuer: 'auth-service',
          expiresIn: '15m',
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          algorithm: 'HS256',
        });
      }
      case 'refresh': {
        return this.jwtService.sign(tokenPayload, {
          issuer: 'auth-service',
          expiresIn: '7d',
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          algorithm: 'HS256',
        });
      }
    }
  }

  verifyToken(accessToken: string, tokenType: TokenType): TokenPayload {
    try {
      const payload: TokenPayload = this.jwtService.verify<TokenPayload>(
        accessToken,
        {
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          issuer: 'auth-service',
        },
      );
      if (payload.type !== tokenType) {
        throw new UnauthorizedException('Invalid token type');
      }
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
  generateAccessToken(userId: string): string {
    return this.generateToken(userId, 'access');
  }

  generateRefreshToken(userId: string): string {
    return this.generateToken(userId, 'refresh');
  }

  refreshAccessToken(refreshToken: string): string {
    const payload: TokenPayload = this.verifyToken(refreshToken, 'refresh');
    const accessToken = this.generateToken(payload.sub, 'access');
    return accessToken;
  }
}
