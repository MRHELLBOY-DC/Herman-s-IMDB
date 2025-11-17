import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // GET /reviews/movie/:movieId - Ver reviews de una película (PÚBLICO)
  @Get('movie/:movieId')
  findByMovie(@Param('movieId') movieId: string) {
    return this.reviewsService.findByMovie(+movieId);
  }

  // GET /reviews/my-reviews - Mis últimas reviews (PROTEGIDO)
  @UseGuards(JwtAuthGuard)
  @Get('my-reviews')
  findMyReviews(@CurrentUser() user: any) {
    return this.reviewsService.findMyReviews(user.sub);
  }

  // POST /reviews - Crear review (PROTEGIDO)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createReviewDto: CreateReviewDto, @CurrentUser() user: any) {
    return this.reviewsService.create(createReviewDto, user.sub);
  }

  // PATCH /reviews/:id - Editar mi review (PROTEGIDO)
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateReviewDto: UpdateReviewDto,
    @CurrentUser() user: any,
  ) {
    return this.reviewsService.update(+id, updateReviewDto, user.sub);
  }

  // DELETE /reviews/:id - Eliminar mi review (PROTEGIDO)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reviewsService.remove(+id, user.sub);
  }
}
