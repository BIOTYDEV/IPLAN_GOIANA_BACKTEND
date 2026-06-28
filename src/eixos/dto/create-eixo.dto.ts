import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateEixoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nome: string;

  @IsString()
  @IsOptional()
  descricao?: string;
}
