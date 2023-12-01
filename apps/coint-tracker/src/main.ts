import { NestFactory } from '@nestjs/core';
import { CointTrackerModule } from './coint-tracker.module';

async function bootstrap() {
  const app = await NestFactory.create(CointTrackerModule);
  await app.listen(3000);
}
bootstrap();
