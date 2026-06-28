import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { StatusAcao } from '../../generated/prisma/enums';

export class CreateAcaoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  titulo!: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsInt()
  @IsNotEmpty()
  secretariaId!: number;

  @IsInt()
  @IsNotEmpty()
  eixoId!: number;

  @IsInt()
  @IsNotEmpty()
  odsId!: number;

  @IsDateString()
  @IsOptional()
  prazo?: string;

  @IsInt()
  @IsOptional()
  responsavelId?: number;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  metaQuantitativa?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  indicador?: string;

  @IsEnum(StatusAcao)
  @IsOptional()
  status?: StatusAcao;

  @IsOptional()
  @IsInt()
  progresso?: number;

  @IsOptional()
  @IsInt()
  acaoPaiId?: number;

  @IsOptional()
  @IsNumber()
  usuarioId?: number;

  @IsOptional()
  @IsString()
  roleLogado?: string;
}
