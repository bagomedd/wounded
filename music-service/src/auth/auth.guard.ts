import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import jwt, {
  JsonWebTokenError,
  JwtPayload,
  NotBeforeError,
  TokenExpiredError,
} from 'jsonwebtoken';

export type AuthUser = {
  userId: string;
};

export interface RequestWithUser extends Request {
  user: AuthUser;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authHeader = request.headers.authorization;

    if (typeof authHeader !== 'string') {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const [type, token] = authHeader.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid Authorization format');
    }

    try {
      const payload = jwt.verify(
        token,
        this.configService.getOrThrow<string>('JWT_SECRET'),
        {
          issuer: 'auth-service',
        },
      ) as JwtPayload;
      const userId =
        typeof payload.sub === 'string'
          ? payload.sub
          : this.getLegacyUserId(payload);

      if (typeof userId !== 'string') {
        throw new UnauthorizedException('Invalid token payload');
      }

      request.user = { userId };
      return true;
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw new UnauthorizedException('Token expired');
      }

      if (error instanceof NotBeforeError) {
        throw new UnauthorizedException('Token not active yet');
      }

      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Invalid token');
      }

      throw error;
    }
  }

  private getLegacyUserId(payload: JwtPayload): string | undefined {
    const legacyPayload = payload as JwtPayload & { userId?: unknown };
    return typeof legacyPayload.userId === 'string'
      ? legacyPayload.userId
      : undefined;
  }
}
