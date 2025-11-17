import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { MoviesModule } from '../movies/movies.module';

@Module({
  imports: [MoviesModule],
  controllers: [UploadsController],
})
export class UploadsModule {}
