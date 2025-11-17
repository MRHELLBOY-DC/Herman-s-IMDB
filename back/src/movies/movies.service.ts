import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from './entities/movie.entity';
import { CreateMovieDto } from './dtos/create-movie.dto';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private moviesRepository: Repository<Movie>,
  ) {}

  async create(createMovieDto: CreateMovieDto): Promise<Movie> {
    const movie = this.moviesRepository.create(createMovieDto);
    return this.moviesRepository.save(movie);
  }

  async findTop20(): Promise<any[]> {
    const movies = await this.moviesRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.reviews', 'review')
      .loadRelationCountAndMap('movie.reviewCount', 'movie.reviews')
      .getMany();

    // Calcular rating promedio para cada película
    const moviesWithRating = movies.map(movie => {
      const totalRating = movie.reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = movie.reviews.length > 0 ? totalRating / movie.reviews.length : 0;
      
      return {
        id: movie.id,
        title: movie.title,
        year: movie.year,
        imageUrl: movie.imageUrl,
        averageRating: Number(averageRating.toFixed(1)),
        reviewCount: movie.reviews.length,
      };
    });

    // Ordenar por rating y retornar top 20
    return moviesWithRating
      .sort((a, b) => b.averageRating - a.averageRating)
      .slice(0, 20);
  }

  async findOne(id: number): Promise<any> {
    const movie = await this.moviesRepository.findOne({
      where: { id },
      relations: ['reviews', 'reviews.user'],
    });

    if (!movie) {
      throw new NotFoundException(`Movie with ID ${id} not found`);
    }

    // Calcular rating promedio
    const totalRating = movie.reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = movie.reviews.length > 0 ? totalRating / movie.reviews.length : 0;

    // Formatear reviews para incluir solo datos necesarios
    const formattedReviews = movie.reviews.map(review => ({
      id: review.id,
      rating: review.rating,
      text: review.text,
      user: {
        id: review.user.id,
        fullName: review.user.fullName,
      },
    }));

    return {
      id: movie.id,
      title: movie.title,
      year: movie.year,
      imageUrl: movie.imageUrl,
      averageRating: Number(averageRating.toFixed(1)),
      reviewCount: movie.reviews.length,
      reviews: formattedReviews,
    };
  }

  async findAll(): Promise<Movie[]> {
    return this.moviesRepository.find();
  }

  async findByTitle(title: string): Promise<Movie | null> {
    return this.moviesRepository.findOne({ where: { title } });
  }

  async updateImage(id: number, imageUrl: string): Promise<Movie> {
    const movie = await this.moviesRepository.findOne({ where: { id } });
    
    if (!movie) {
      throw new NotFoundException(`Movie with ID ${id} not found`);
    }

    movie.imageUrl = imageUrl;
    return this.moviesRepository.save(movie);
  }
}
