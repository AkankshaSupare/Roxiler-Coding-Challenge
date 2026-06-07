import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { SubmitRatingDto } from './dto/submit-rating.dto';

@Injectable()
export class RatingsService {
  constructor(@InjectRepository(Rating) private repo: Repository<Rating>) {}

  async submitOrUpdate(userId: number, dto: SubmitRatingDto) {
    let rating = await this.repo.findOne({ where: { userId, storeId: dto.storeId } });
    if (rating) {
      rating.value = dto.value;
    } else {
      rating = this.repo.create({ userId, storeId: dto.storeId, value: dto.value });
    }
    return this.repo.save(rating);
  }

  async getMyRating(userId: number, storeId: number) {
    return this.repo.findOne({ where: { userId, storeId } });
  }

  async countAll() {
    return this.repo.count();
  }
}
