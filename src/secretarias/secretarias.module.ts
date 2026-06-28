import { Module } from '@nestjs/common';
import { SecretariasController } from './controllers/secretarias.controller';
import { SecretariasService } from './services/secretarias.service';

@Module({
  controllers: [SecretariasController],
  providers: [SecretariasService],
  exports: [SecretariasService],
})
export class SecretariasModule {}
