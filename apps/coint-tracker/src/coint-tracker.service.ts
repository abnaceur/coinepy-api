import { Injectable } from '@nestjs/common';

@Injectable()
export class CointTrackerService {
  getHello(): string {
    return 'Hello World!';
  }
}
