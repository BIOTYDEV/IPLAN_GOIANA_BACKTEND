import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateOdsDto } from '../dto/create-ods.dto';
import { OdsService } from '../services/ods.service';
import { UpdateOdsDto } from '../dto/update-ods.dto';

@Controller('ods')
export class OdsController {
  constructor(private readonly odsService: OdsService) {}

  @Post()
  create(@Body() createOdsDto: CreateOdsDto): Promise<any> {
    return this.odsService.create(createOdsDto);
  }

  @Get()
  findAll(): Promise<any[]> {
    return this.odsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.odsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOdsDto: UpdateOdsDto,
  ): Promise<any> {
    return this.odsService.update(id, updateOdsDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.odsService.remove(id);
  }
}
