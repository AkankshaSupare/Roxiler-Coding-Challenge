import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
export declare class StoresController {
    private storesService;
    constructor(storesService: StoresService);
    create(dto: CreateStoreDto): Promise<import("./store.entity").Store>;
    findAll(name?: string, address?: string): Promise<{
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
    findAllAdmin(name?: string, email?: string, address?: string): Promise<{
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
    myStores(req: any): Promise<{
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
    findOne(id: string): Promise<import("./store.entity").Store>;
}
