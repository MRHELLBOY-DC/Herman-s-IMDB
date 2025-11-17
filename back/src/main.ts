import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  try {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);

    app.enableCors({
      origin: ['http://localhost:5173','http://localhost:5174' , 'http://localhost:5175'], // Aceptar ambos puertos
      credentials: true,
    });

    app.useGlobalPipes(new ValidationPipe());
    
    // Servir archivos estáticos desde la carpeta public
    // La carpeta public contendrá: public/images/movies/1.jpg
    // Se accederá como: http://localhost:3000/images/movies/1.jpg
    app.useStaticAssets(join(__dirname, '..', 'public'));
    
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    console.log(`✅ Application is running on: http://localhost:${port}`);
  } catch (error) {
    console.error('❌ Error starting application:', error);
    process.exit(1);
  }
}

bootstrap();
