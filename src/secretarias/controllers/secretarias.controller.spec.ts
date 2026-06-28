import { Test, TestingModule } from '@nestjs/testing';
import { SecretariasService } from '../services/secretarias.service';
import { SecretariasController } from './secretarias.controller';

describe('SecretariasController', () => {
  let controller: SecretariasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SecretariasController],
      providers: [SecretariasService],
    }).compile();

    controller = module.get<SecretariasController>(SecretariasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
