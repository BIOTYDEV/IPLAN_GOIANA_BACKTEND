import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { AcoesService } from '../services/acoes.service';
import { CreateAcaoDto } from '../dto/create-acao.dto';
import { UpdateAcaoDto } from '../dto/update-acao.dto';

@Controller('acoes')
export class AcoesController {
  constructor(private readonly acoesService: AcoesService) {}

  @Post()
  create(@Body() createAcaoDto: CreateAcaoDto): Promise<any> {
    return this.acoesService.create(createAcaoDto);
  }

  @Get()
  findAll(@Query() query: any): Promise<any[]> {
    return this.acoesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.acoesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAcaoDto: UpdateAcaoDto,
  ): Promise<any> {
    return this.acoesService.update(id, updateAcaoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Query('usuarioId') usuarioId?: string) {
    return this.acoesService.remove(+id, usuarioId ? +usuarioId : undefined);
  }
}
