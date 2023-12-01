import { Module } from '@nestjs/common';
import { CointTrackerController } from './coint-tracker.controller';
import { CointTrackerService } from './coint-tracker.service';

@Module({
  imports: [],
  controllers: [CointTrackerController],
  providers: [CointTrackerService],
})
export class CointTrackerModule {}
