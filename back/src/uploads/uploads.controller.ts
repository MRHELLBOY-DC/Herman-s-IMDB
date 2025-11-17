import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { extname } from 'path';
import { MoviesService } from '../movies/movies.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly moviesService: MoviesService) {}

  // Endpoint para subir imagen de película
  @Post('movie/:id')
  @UseInterceptors(
    FileInterceptor('foto', {
      storage: diskStorage({
        destination: (req, file, callback) => {
          const uploadPath = './public/images/movies';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          callback(null, uploadPath);
        },
        filename: (req, file, callback) => {
          const id = req.params.id;
          const ext = extname(file.originalname);
          callback(null, `${id}${ext}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return callback(
            new BadRequestException('Solo se permiten imágenes'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async uploadMovieImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No se ha enviado ningún archivo');
    }

    const imageUrl = `/images/movies/${file.filename}`;
    
    // Actualizar automáticamente la película con la URL de la imagen
    await this.moviesService.updateImage(+id, imageUrl);

    return {
      message: 'Archivo subido correctamente',
      url: imageUrl,
    };
  }

  // Endpoint para subir avatar de usuario (opcional)
  @Post('user/:id')
  @UseInterceptors(
    FileInterceptor('foto', {
      storage: diskStorage({
        destination: (req, file, callback) => {
          const uploadPath = './public/images/users';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          callback(null, uploadPath);
        },
        filename: (req, file, callback) => {
          const id = req.params.id;
          const ext = extname(file.originalname);
          callback(null, `${id}${ext}`);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (req, file, callback) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return callback(
            new BadRequestException('Solo se permiten imágenes'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  uploadUserImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No se ha enviado ningún archivo');
    }

    return {
      message: 'Archivo subido correctamente',
      url: `/images/users/${file.filename}`,
    };
  }
}
