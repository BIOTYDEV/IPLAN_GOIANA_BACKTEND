import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSecretariaDto } from '../dto/create-secretaria.dto';
import { UpdateSecretariaDto } from '../dto/update-secretaria.dto';

@Injectable()
export class SecretariasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createSecretariaDto: CreateSecretariaDto): Promise<any> {
    const existe = await this.prisma.secretaria.findUnique({
      where: { nome: createSecretariaDto.nome },
    });

    if (existe) {
      throw new ConflictException('Secretaria já cadastrada.');
    }

    return this.prisma.secretaria.create({
      data: createSecretariaDto,
    });
  }

  async findAll(): Promise<any[]> {
    return this.prisma.secretaria.findMany();
  }

  async findOne(id: number): Promise<any> {
    const secretaria = await this.prisma.secretaria.findUnique({
      where: { id },
    });

    if (!secretaria) {
      throw new NotFoundException('Secretaria não encontrada.');
    }

    return secretaria;
  }

  async update(
    id: number,
    updateSecretariaDto: UpdateSecretariaDto,
  ): Promise<any> {
    await this.findOne(id);
    return this.prisma.secretaria.update({
      where: { id },
      data: updateSecretariaDto,
    });
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return this.prisma.secretaria.delete({
      where: { id },
    });
  }
}
