import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateOdsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  codigo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nome: string;

  @IsString()
  @IsOptional()
  descricao?: string;
}
