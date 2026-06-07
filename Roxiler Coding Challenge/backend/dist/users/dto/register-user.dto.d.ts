import { UserRole } from '../user.entity';
export declare class RegisterUserDto {
    name: string;
    email: string;
    password: string;
    address: string;
    role: UserRole;
}
