import { Test, TestingModule } from '@nestjs/testing';
import { SecretariasService } from '../secretarias.service';

describe('SecretariasService', () => {
  let service: SecretariasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SecretariasService],
    }).compile();

    service = module.get<SecretariasService>(SecretariasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
