import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEixoDto } from '../dto/create-eixo.dto';
import { UpdateEixoDto } from '../dto/update-eixo.dto';

@Injectable()
export class EixosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEixoDto: CreateEixoDto): Promise<any> {
    const existe = await this.prisma.eixo.findUnique({
      where: { nome: createEixoDto.nome },
    });

    if (existe) {
      throw new ConflictException('Eixo já cadastrado.');
    }

    return this.prisma.eixo.create({
      data: createEixoDto,
    });
  }

  async findAll(): Promise<any[]> {
    return this.prisma.eixo.findMany();
  }

  async findOne(id: number): Promise<any> {
    const eixo = await this.prisma.eixo.findUnique({
      where: { id },
    });

    if (!eixo) {
      throw new NotFoundException('Eixo não encontrado.');
    }

    return eixo;
  }

  async update(id: number, updateEixoDto: UpdateEixoDto): Promise<any> {
    await this.findOne(id);
    return this.prisma.eixo.update({
      where: { id },
      data: updateEixoDto,
    });
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return this.prisma.eixo.delete({
      where: { id },
    });
  }
}
