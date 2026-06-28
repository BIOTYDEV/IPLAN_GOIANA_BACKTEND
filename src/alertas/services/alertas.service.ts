/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAlertaDto } from '../dto/create-alerta.dto';
import { UpdateAlertaDto } from '../dto/update-alerta.dto';

@Injectable()
export class AlertasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createAlertaDto: CreateAlertaDto): Promise<any> {
    return this.prisma.alerta.create({
      data: createAlertaDto,
    });
  }

  async findAll(filtros: any): Promise<any[]> {
    const where: any = {};

    if (filtros.usuarioId) where.usuarioId = Number(filtros.usuarioId);
    if (filtros.acaoId) where.acaoId = Number(filtros.acaoId);
    if (filtros.status) where.status = filtros.status;
    if (filtros.tipo) where.tipo = filtros.tipo;

    return this.prisma.alerta.findMany({
      where,
      orderBy: { criadoEm: 'desc' },
      include: {
        acao: {
          select: {
            id: true,
            titulo: true,
            prazo: true,
            secretaria: { select: { nome: true } },
          },
        },
      },
    });
  }

  async findOne(id: number): Promise<any> {
    const alerta = await this.prisma.alerta.findUnique({
      where: { id },
      include: {
        acao: true,
        usuario: { select: { id: true, nome: true, email: true } },
      },
    });

    if (!alerta) {
      throw new NotFoundException('Alerta não encontrado.');
    }

    return alerta;
  }

  async update(id: number, updateAlertaDto: UpdateAlertaDto): Promise<any> {
    await this.findOne(id);
    return this.prisma.alerta.update({
      where: { id },
      data: updateAlertaDto,
    });
  }

  async remove(id: number): Promise<any> {
    await this.findOne(id);
    return this.prisma.alerta.delete({
      where: { id },
    });
  }

  // ========================================================
  // MÉTODOS DE REGRAS E CONFIGURAÇÕES
  // ========================================================
  async getConfig() {
    // Agora o TypeScript sabe que "configuracao" existe!
    let config = await this.prisma.configuracao.findUnique({
      where: { id: 1 },
    });

    if (!config) {
      config = await this.prisma.configuracao.create({
        data: {
          id: 1,
          diasAviso: 7,
          recorrencia: 'Diariamente',
          notificarSistema: true,
          notificarEmailResp: true,
          notificarEmailPrefeito: false,
        },
      });
    }
    return config;
  }

  async updateConfig(data: any) {
    // Adicionamos o 'await' aqui para o ESLint ficar feliz!
    return await this.prisma.configuracao.upsert({
      where: { id: 1 },
      update: data,
      create: { id: 1, ...data },
    });
  }
}
