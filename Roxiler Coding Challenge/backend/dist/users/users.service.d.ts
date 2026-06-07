import { Repository } from 'typeorm';
import { User, UserRole } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
export declare class UsersService {
    private repo;
    constructor(repo: Repository<User>);
    register(dto: RegisterUserDto): Promise<Omit<User, 'password'>>;
    create(dto: CreateUserDto): Promise<Omit<User, 'password'>>;
    findAll(filters: {
        name?: string;
        email?: string;
        address?: string;
        role?: string;
    }): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }[]>;
    findById(id: number): Promise<User | null>;
    findByEmail(email: string): Promise<User | null>;
    updatePassword(id: number, password: string): Promise<{
        message: string;
    }>;
    countAll(): Promise<number>;
}
