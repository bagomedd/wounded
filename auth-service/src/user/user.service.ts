import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserData, LoginUserData } from './types/createUserData';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}
  async createUser(createUserData: CreateUserData): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: {
        login: createUserData.login,
      },
    });
    if (existingUser) {
      throw new ConflictException('User is arleady exist');
    }
    const user = this.userRepository.create({
      login: createUserData.login,
      password: createUserData.password,
    });
    return await this.userRepository.save(user);
  }
  async loginUser(loginUserData: LoginUserData): Promise<User> {
    const user = await this.userRepository.findOne({
      where: {
        login: loginUserData.login,
      },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid login or password');
    }
    if (user.password !== loginUserData.password) {
      throw new UnauthorizedException('Invalid login or password');
    }
    return user;
  }
}
