import { UsersService } from '../users/users.service';
import { StoresService } from '../stores/stores.service';
import { RatingsService } from '../ratings/ratings.service';
export declare class AdminController {
    private usersService;
    private storesService;
    private ratingsService;
    constructor(usersService: UsersService, storesService: StoresService, ratingsService: RatingsService);
    dashboard(): Promise<{
        totalUsers: number;
        totalStores: number;
        totalRatings: number;
    }>;
}
