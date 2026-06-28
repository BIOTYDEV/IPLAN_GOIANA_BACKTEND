import { PartialType } from '@nestjs/mapped-types';
import { CreateOdsDto } from './create-ods.dto';

export class UpdateOdsDto extends PartialType(CreateOdsDto) {}
