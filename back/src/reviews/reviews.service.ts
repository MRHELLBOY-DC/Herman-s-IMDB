import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
  ) {}

  // Crear review (usuario autenticado)
  async create(createReviewDto: CreateReviewDto, userId: number): Promise<Review> {
    // Verificar si el usuario ya tiene una review para esta película
    const existingReview = await this.reviewsRepository.findOne({
      where: {
        user: { id: userId },
        movie: { id: createReviewDto.movieId },
      },
    });

    if (existingReview) {
      throw new ConflictException('Ya has creado una review para esta película. Puedes editarla en lugar de crear una nueva.');
    }

    const review = this.reviewsRepository.create({
      text: createReviewDto.text,
      rating: createReviewDto.rating,
      user: { id: userId },
      movie: { id: createReviewDto.movieId },
    });

    return this.reviewsRepository.save(review);
  }

  // Obtener todas las reviews de una película (público)
  async findByMovie(movieId: number): Promise<Review[]> {
    return this.reviewsRepository.find({
      where: { movie: { id: movieId } },
      relations: ['user'],
      order: { id: 'DESC' },
    });
  }

  // Obtener mis reviews (usuario autenticado)
  async findMyReviews(userId: number): Promise<Review[]> {
    return this.reviewsRepository.find({
      where: { user: { id: userId } },
      relations: ['movie'],
      order: { id: 'DESC' },
    });
  }

  // Obtener una review por ID
  async findOne(id: number): Promise<Review> {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: ['user', 'movie'],
    });

    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }

    return review;
  }

  // Actualizar review (solo el dueño)
  async update(id: number, updateReviewDto: UpdateReviewDto, userId: number): Promise<Review> {
    const review = await this.findOne(id);

    // Verificar que el usuario sea el dueño de la review
    if (review.user.id !== userId) {
      throw new ForbiddenException('No tienes permiso para editar esta review');
    }

    // Actualizar solo los campos enviados
    if (updateReviewDto.rating !== undefined) {
      review.rating = updateReviewDto.rating;
    }
    if (updateReviewDto.text !== undefined) {
      review.text = updateReviewDto.text;
    }

    return this.reviewsRepository.save(review);
  }

  // Eliminar review (solo el dueño)
  async remove(id: number, userId: number): Promise<void> {
    const review = await this.findOne(id);

    // Verificar que el usuario sea el dueño de la review
    if (review.user.id !== userId) {
      throw new ForbiddenException('No tienes permiso para eliminar esta review');
    }

    await this.reviewsRepository.remove(review);
  }
}
