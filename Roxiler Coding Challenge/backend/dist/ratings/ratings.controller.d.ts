import { RatingsService } from './ratings.service';
import { SubmitRatingDto } from './dto/submit-rating.dto';
export declare class RatingsController {
    private ratingsService;
    constructor(ratingsService: RatingsService);
    submit(req: any, dto: SubmitRatingDto): Promise<import("./rating.entity").Rating>;
    myRating(req: any, storeId: string): Promise<import("./rating.entity").Rating | null>;
}
