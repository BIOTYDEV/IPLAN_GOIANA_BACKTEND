import { PartialType } from '@nestjs/mapped-types';
import { CreateEixoDto } from './create-eixo.dto';

export class UpdateEixoDto extends PartialType(CreateEixoDto) {}
