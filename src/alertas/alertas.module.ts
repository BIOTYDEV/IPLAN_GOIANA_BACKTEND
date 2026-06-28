import { Module } from '@nestjs/common';
import { AlertasController } from './controllers/alertas.controller';
import { AlertasService } from './services/alertas.service';
import { AlertasCronService } from './services/alertas-cron.service';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [ScheduleModule.forRoot(), AlertasModule],
  controllers: [AlertasController],
  providers: [AlertasService, AlertasCronService],
  exports: [AlertasService],
})
export class AlertasModule {}
