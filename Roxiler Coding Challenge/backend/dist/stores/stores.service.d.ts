import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
export declare class StoresService {
    private repo;
    constructor(repo: Repository<Store>);
    create(dto: CreateStoreDto): Promise<Store>;
    findAll(filters: {
        name?: string;
        address?: string;
    }): Promise<{
        avgRating: string;
        id: number;
        name: string;
        email: string;
        address: string;
        owner: import("../users/user.entity").User;
        ownerId: number;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
    }[]>;
    findAllForAdmin(filters: {
        name?: string;
        email?: string;
        address?: string;
    }): Promise<{
        avgRating: string;
        id: number;
        name: string;
        email: string;
        address: string;
        owner: import("../users/user.entity").User;
        ownerId: number;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
    }[]>;
    findById(id: number): Promise<Store>;
    getByOwner(ownerId: number): Promise<{
        raters: {
            userId: number;
            userName: string;
            userEmail: string;
            rating: number;
        }[];
        avgRating: string;
        id: number;
        name: string;
        email: string;
        address: string;
        owner: import("../users/user.entity").User;
        ownerId: number;
        createdAt: Date;
        ratings: import("../ratings/rating.entity").Rating[];
    }[]>;
    countAll(): Promise<number>;
}
