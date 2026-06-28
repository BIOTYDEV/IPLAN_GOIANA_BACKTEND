import { Module } from '@nestjs/common';
import { EixosController } from './controllers/eixos.controller';
import { EixosService } from './services/eixos.service';

@Module({
  controllers: [EixosController],
  providers: [EixosService],
  exports: [EixosService],
})
export class EixosModule {}
