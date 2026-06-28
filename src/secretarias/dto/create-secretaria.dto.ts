import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSecretariaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nome: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  sigla?: string;

  @IsString()
  @IsOptional()
  descricao?: string;
}
