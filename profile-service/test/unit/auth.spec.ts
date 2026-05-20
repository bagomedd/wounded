import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common';
import { TokenExpiredError } from 'jsonwebtoken';
import { AuthGuard } from '../../src/auth/auth.guard';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let jwtService: jest.Mocked<JwtService>;

  const mockContext = (req: any) =>
    ({
      switchToHttp: () => ({
        getRequest: () => req,
      }),
    }) as ExecutionContext;

  beforeEach(() => {
    jwtService = {
      verify: jest.fn(),
    } as any;

    guard = new AuthGuard(jwtService);
  });

  it('should throw if authorization header is missing', () => {
    const req = {
      headers: {},
    };

    const ctx = mockContext(req);

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw if auth format is invalid', () => {
    const req = {
      headers: {
        authorization: 'InvalidToken',
      },
    };

    const ctx = mockContext(req);

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw if token is invalid (jwt verify error)', () => {
    const req = {
      headers: {
        authorization: 'Bearer token',
      },
    };

    jwtService.verify.mockImplementation(() => {
      throw new Error('invalid token');
    });

    const ctx = mockContext(req);

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should throw if token is expired', () => {
    const req = {
      headers: {
        authorization: 'Bearer token',
      },
    };

    jwtService.verify.mockImplementation(() => {
      throw new TokenExpiredError('jwt expired', new Date());
    });

    const ctx = mockContext(req);

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('should attach user to request and return true', () => {
    const req: any = {
      headers: {
        authorization: 'Bearer token',
      },
    };

    const payload = { userId: '123' };

    jwtService.verify.mockReturnValue(payload);

    const ctx = mockContext(req);

    const result = guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(req.user).toEqual(payload);
  });
});
