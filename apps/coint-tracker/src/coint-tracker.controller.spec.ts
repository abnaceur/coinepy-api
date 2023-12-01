import { Test, TestingModule } from '@nestjs/testing';
import { CointTrackerController } from './coint-tracker.controller';
import { CointTrackerService } from './coint-tracker.service';

describe('CointTrackerController', () => {
  let cointTrackerController: CointTrackerController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [CointTrackerController],
      providers: [CointTrackerService],
    }).compile();

    cointTrackerController = app.get<CointTrackerController>(CointTrackerController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(cointTrackerController.getHello()).toBe('Hello World!');
    });
  });
});
