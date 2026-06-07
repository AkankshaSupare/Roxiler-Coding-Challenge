import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { SubmitRatingDto } from './dto/submit-rating.dto';
export declare class RatingsService {
    private repo;
    constructor(repo: Repository<Rating>);
    submitOrUpdate(userId: number, dto: SubmitRatingDto): Promise<Rating>;
    getMyRating(userId: number, storeId: number): Promise<Rating | null>;
    countAll(): Promise<number>;
}
