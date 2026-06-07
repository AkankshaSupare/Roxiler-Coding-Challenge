import { Rating } from '../ratings/rating.entity';
import { User } from '../users/user.entity';
export declare class Store {
    id: number;
    name: string;
    email: string;
    address: string;
    owner: User;
    ownerId: number;
    createdAt: Date;
    ratings: Rating[];
}
