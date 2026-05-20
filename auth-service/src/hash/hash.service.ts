import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

@Injectable()
export class HashService {
  constructor() {}
  async hash(str: string): Promise<string> {
    return await argon2.hash(str);
  }
  /**
   * @returns true if equals, false if not equal
   */
  async verify(hashed: string, plain: string): Promise<boolean> {
    return await argon2.verify(hashed, plain);
  }
}
