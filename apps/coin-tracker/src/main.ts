import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './gateway.module';

async function bootstrap() {
  const app = await NestFactory.create(GatewayModule);

  // Enable CORS
  app.enableCors();

  // Set the global API version prefix to '/api/v1'
  const apiVersion = 'api/v1';
  app.setGlobalPrefix(apiVersion);

  // Enable global validation pipe
  app.useGlobalPipes(new ValidationPipe());

  const configService = app.get(ConfigService);
  await app.listen(3000);
  Logger.log("Coin Tracker is running on port ", configService.get('PORT'));
}

bootstrap();
