import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { StatusAlerta, TipoAlerta } from '../../generated/prisma/enums';

export class CreateAlertaDto {
  @IsString()
  @IsNotEmpty()
  mensagem: string;

  @IsEnum(TipoAlerta)
  @IsNotEmpty()
  tipo: TipoAlerta;

  @IsEnum(StatusAlerta)
  @IsOptional()
  status?: StatusAlerta;

  @IsInt()
  @IsOptional()
  acaoId?: number;

  @IsInt()
  @IsNotEmpty()
  usuarioId: number;
}
