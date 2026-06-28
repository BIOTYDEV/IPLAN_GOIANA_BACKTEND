import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOdsDto } from '../dto/create-ods.dto';
import { UpdateOdsDto } from '../dto/update-ods.dto';

@Injectable()
export class OdsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createOdsDto: CreateOdsDto): Promise<any> {
    const existe = await this.prisma.oDS.findUnique({
      where: { codigo: createOdsDto.codigo },
    });

    if (existe) {
      throw new ConflictException('ODS já cadastrado.');
    }

    return this.prisma.oDS.create({
      data: createOdsDto,
    });
  }

  async findAll(): Promise<any[]> {
    return this.prisma.oDS.findMany();
  }

  async findOne(id: number): Promise<any> {
    const ods = await this.prisma.oDS.findUnique({
      where: { id },
    });

    if (!ods) {
      throw new NotFoundException('ODS não encontrado.');
    }

    return ods;
  }

  async update(id: number, updateOdsDto: UpdateOdsDto): Promise<any> {
    await this.findOne(id);
    return this.prisma.oDS.update({
      where: { id },
      data: updateOdsDto,
    });
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return this.prisma.oDS.delete({
      where: { id },
    });
  }
}
