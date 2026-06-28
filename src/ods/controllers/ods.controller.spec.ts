import { Test, TestingModule } from '@nestjs/testing';
import { OdsService } from '../services/ods.service';
import { OdsController } from './ods.controller';

describe('OdsController', () => {
  let controller: OdsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OdsController],
      providers: [OdsService],
    }).compile();

    controller = module.get<OdsController>(OdsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
