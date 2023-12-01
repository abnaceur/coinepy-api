import { Controller, Get } from '@nestjs/common';
import { CointTrackerService } from './coint-tracker.service';

@Controller()
export class CointTrackerController {
  constructor(private readonly cointTrackerService: CointTrackerService) {}

  @Get()
  getHello(): string {
    return this.cointTrackerService.getHello();
  }
}
