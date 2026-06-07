import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { SubmitRatingDto } from './dto/submit-rating.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('ratings')
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @Post()
  submit(@Request() req, @Body() dto: SubmitRatingDto) {
    return this.ratingsService.submitOrUpdate(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.USER)
  @Get('my/:storeId')
  myRating(@Request() req, @Param('storeId') storeId: string) {
    return this.ratingsService.getMyRating(req.user.id, +storeId);
  }
}
