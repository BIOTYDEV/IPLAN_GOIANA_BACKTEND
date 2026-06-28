import { Module } from '@nestjs/common';
import { EventosController } from './controllers/eventos.controller';
import { EventosService } from './services/eventos.service';

@Module({
  controllers: [EventosController],
  providers: [EventosService],
  exports: [EventosService],
})
export class EventosModule {}
