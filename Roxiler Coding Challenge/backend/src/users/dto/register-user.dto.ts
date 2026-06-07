import { IsEmail, IsEnum, IsString, Length, Matches, MaxLength } from 'class-validator';
import { UserRole } from '../user.entity';

export class RegisterUserDto {
  @IsString()
  @Length(20, 60)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @Length(8, 16)
  @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/, {
    message: 'Password must have at least one uppercase letter and one special character',
  })
  password: string;

  @IsString()
  @MaxLength(400)
  address: string;

  @IsEnum(UserRole)
  role: UserRole;
}
