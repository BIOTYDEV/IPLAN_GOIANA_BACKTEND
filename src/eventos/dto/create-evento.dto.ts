import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { TipoEvento } from '../../generated/prisma/enums';

export class CreateEventoDto {
  @IsEnum(TipoEvento)
  @IsNotEmpty()
  tipo: TipoEvento;

  @IsString()
  @IsOptional()
  descricao?: string;

  @IsString()
  @IsOptional()
  dadosAntigos?: string;

  @IsString()
  @IsOptional()
  dadosNovos?: string;

  @IsInt()
  @IsNotEmpty()
  acaoId: number;

  @IsInt()
  @IsNotEmpty()
  usuarioId: number;
}
