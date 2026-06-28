import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateRelatorioDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  formato: string;

  @IsString()
  @IsNotEmpty()
  tamanho: string;

  @IsNumber()
  @IsNotEmpty()
  geradoPorId: number;
}
