import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { EixosService } from '../services/eixos.service';
import { CreateEixoDto } from '../dto/create-eixo.dto';
import { UpdateEixoDto } from '../dto/update-eixo.dto';

@Controller('eixos')
export class EixosController {
  constructor(private readonly eixosService: EixosService) {}

  @Post()
  create(@Body() createEixoDto: CreateEixoDto): Promise<any> {
    return this.eixosService.create(createEixoDto);
  }

  @Get()
  findAll(): Promise<any[]> {
    return this.eixosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.eixosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEixoDto: UpdateEixoDto,
  ): Promise<any> {
    return this.eixosService.update(id, updateEixoDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.eixosService.remove(id);
  }
}
