import { Module } from '@nestjs/common';
import { AcoesController } from './controllers/acoes.controller';
import { AcoesService } from './services/acoes.service';

@Module({
  controllers: [AcoesController],
  providers: [AcoesService],
  exports: [AcoesService],
})
export class AcoesModule {}
