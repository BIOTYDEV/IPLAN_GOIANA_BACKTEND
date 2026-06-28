/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRelatorioDto } from '../dto/create-relatorio.dto';

@Injectable()
export class RelatoriosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createRelatorioDto: CreateRelatorioDto) {
    return await this.prisma.relatorio.create({
      data: {
        nome: createRelatorioDto.nome,
        formato: createRelatorioDto.formato,
        tamanho: createRelatorioDto.tamanho,
        geradoPorId: Number(createRelatorioDto.geradoPorId),
      },
    });
  }

  async findAll(filtros: any) {
    const { roleLogado, usuarioIdLogado } = filtros;
    const where: any = {};

    if (
      roleLogado &&
      !['ADMIN', 'PLANEJAMENTO', 'PREFEITO'].includes(String(roleLogado))
    ) {
      where.geradoPorId = Number(usuarioIdLogado);
    }

    const relatorios = await this.prisma.relatorio.findMany({
      where,
      orderBy: {
        dataGeracao: 'desc',
      },
      include: {
        geradoPor: {
          select: {
            nome: true,
            email: true,
          },
        },
      },
    });

    return relatorios.map((rel) => ({
      id: rel.id.toString(),
      nome: rel.nome,
      dataGeracao: rel.dataGeracao,
      formato: rel.formato,
      tamanho: rel.tamanho,
      urlDownload: '#',
      geradoPor: rel.geradoPor.email,
    }));
  }

  async remove(id: number) {
    return await this.prisma.relatorio.delete({
      where: { id },
    });
  }
}
