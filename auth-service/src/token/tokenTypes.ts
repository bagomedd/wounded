export type TokenType = 'access' | 'refresh';

export type TokenPayload = {
  sub: string;
  type: TokenType;
  iat?: number;
  exp?: number;
  iss?: 'auth-service';
};
