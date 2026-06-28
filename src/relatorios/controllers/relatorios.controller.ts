import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { RelatoriosService } from '../services/relatorios.service';
import { CreateRelatorioDto } from '../dto/create-relatorio.dto';

@Controller('relatorios-gerados')
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  @Post()
  create(@Body() createRelatorioDto: CreateRelatorioDto) {
    return this.relatoriosService.create(createRelatorioDto);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.relatoriosService.findAll(query);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.relatoriosService.remove(+id);
  }
}
