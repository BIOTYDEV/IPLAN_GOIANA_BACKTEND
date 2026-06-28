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
import { SecretariasService } from '../services/secretarias.service';
import { CreateSecretariaDto } from '../dto/create-secretaria.dto';
import { UpdateSecretariaDto } from '../dto/update-secretaria.dto';

@Controller('secretarias')
export class SecretariasController {
  constructor(private readonly secretariasService: SecretariasService) {}

  @Post()
  create(@Body() createSecretariaDto: CreateSecretariaDto): Promise<any> {
    return this.secretariasService.create(createSecretariaDto);
  }

  @Get()
  findAll(): Promise<any[]> {
    return this.secretariasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.secretariasService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSecretariaDto: UpdateSecretariaDto,
  ): Promise<any> {
    return this.secretariasService.update(id, updateSecretariaDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.secretariasService.remove(id);
  }
}
