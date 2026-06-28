import { Test, TestingModule } from '@nestjs/testing';
import { AcoesService } from '../services/acoes.service';
import { AcoesController } from './acoes.controller';

describe('AcoesController', () => {
  let controller: AcoesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AcoesController],
      providers: [AcoesService],
    }).compile();

    controller = module.get<AcoesController>(AcoesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
