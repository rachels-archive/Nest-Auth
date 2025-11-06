import { IsEmail, IsNotEmpty, Matches } from 'class-validator';

export class SignupDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z]).{8,}$/, {
    message:
      'Password must be at least 8 characters with upper and lowercase letters',
  })
  password: string;
}
