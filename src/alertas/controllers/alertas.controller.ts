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
import { AlertasService } from '../services/alertas.service';
import { CreateAlertaDto } from '../dto/create-alerta.dto';
import { UpdateAlertaDto } from '../dto/update-alerta.dto';

@Controller('alertas')
export class AlertasController {
  constructor(private readonly alertasService: AlertasService) {}

  @Post()
  create(@Body() createAlertaDto: CreateAlertaDto): Promise<any> {
    return this.alertasService.create(createAlertaDto);
  }

  @Get()
  findAll(@Query() query: any): Promise<any[]> {
    return this.alertasService.findAll(query);
  }

  // ========================================================
  // ROTAS DE CONFIGURAÇÃO (DEVEM FICAR ANTES DO :id)
  // ========================================================
  @Get('configuracoes/regras')
  getConfig() {
    return this.alertasService.getConfig();
  }

  @Post('configuracoes/regras')
  updateConfig(@Body() data: any) {
    return this.alertasService.updateConfig(data);
  }
  // ========================================================

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.alertasService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAlertaDto: UpdateAlertaDto,
  ): Promise<any> {
    return this.alertasService.update(id, updateAlertaDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.alertasService.remove(id);
  }
}
