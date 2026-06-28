import { Module } from '@nestjs/common';
import { OdsController } from './controllers/ods.controller';
import { OdsService } from './services/ods.service';

@Module({
  controllers: [OdsController],
  providers: [OdsService],
  exports: [OdsService],
})
export class OdsModule {}
