import { PartialType } from '@nestjs/mapped-types';
import { CreateAcaoDto } from './create-acao.dto';
import { IsNumber, IsOptional } from 'class-validator';

export class UpdateAcaoDto extends PartialType(CreateAcaoDto) {
  @IsOptional()
  @IsNumber()
  usuarioId?: number;
}
