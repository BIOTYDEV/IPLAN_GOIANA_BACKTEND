import { Test, TestingModule } from '@nestjs/testing';
import { EventosService } from '../services/eventos.service';
import { EventosController } from './eventos.controller';

describe('EventosController', () => {
  let controller: EventosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventosController],
      providers: [EventosService],
    }).compile();

    controller = module.get<EventosController>(EventosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
