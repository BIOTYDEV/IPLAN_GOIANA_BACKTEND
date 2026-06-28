/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEventoDto } from '../dto/create-evento.dto';
import { UpdateEventoDto } from '../dto/update-evento.dto';

@Injectable()
export class EventosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createEventoDto: CreateEventoDto): Promise<any> {
    return this.prisma.evento.create({
      data: createEventoDto,
    });
  }

  async findAll(filtros: any): Promise<any[]> {
    const where: any = {};

    if (filtros.acaoId) where.acaoId = Number(filtros.acaoId);
    if (filtros.usuarioId) where.usuarioId = Number(filtros.usuarioId);
    if (filtros.tipo) where.tipo = filtros.tipo;

    return this.prisma.evento.findMany({
      where,
      orderBy: { criadoEm: 'desc' },
      include: {
        usuario: { select: { id: true, nome: true, role: true } },
      },
    });
  }

  async findOne(id: number): Promise<any> {
    const evento = await this.prisma.evento.findUnique({
      where: { id },
      include: {
        acao: { select: { id: true, titulo: true } },
        usuario: { select: { id: true, nome: true, email: true } },
      },
    });

    if (!evento) {
      throw new NotFoundException('Evento não encontrado.');
    }

    return evento;
  }

  async update(id: number, updateEventoDto: UpdateEventoDto): Promise<any> {
    await this.findOne(id);
    return this.prisma.evento.update({
      where: { id },
      data: updateEventoDto,
    });
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return this.prisma.evento.delete({
      where: { id },
    });
  }
}
