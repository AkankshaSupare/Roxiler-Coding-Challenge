import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UserRole } from './user.entity';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    register(dto: RegisterUserDto): Promise<Omit<import("./user.entity").User, "password">>;
    create(dto: CreateUserDto): Promise<Omit<import("./user.entity").User, "password">>;
    findAll(name?: string, email?: string, address?: string, role?: string): Promise<{
        id: number;
        name: string;
        email: string;
        address: string;
        role: UserRole;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
        stores: import("../stores/store.entity").Store[];
    }[]>;
    findOne(id: string): Promise<import("./user.entity").User | null>;
    updatePassword(req: any, dto: UpdatePasswordDto): Promise<{
        message: string;
    }>;
}
