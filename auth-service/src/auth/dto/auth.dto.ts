import { IsNotEmpty } from 'class-validator';

class RegisterDto {
  @IsNotEmpty()
  login: string;

  @IsNotEmpty()
  password: string;
}
class LoginDto {
  @IsNotEmpty()
  login: string;

  @IsNotEmpty()
  password: string;
}
export { RegisterDto, LoginDto };
