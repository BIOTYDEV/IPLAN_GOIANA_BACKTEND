/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TipoEvento } from '../../generated/prisma/client';

@Injectable()
export class AcoesService {
  constructor(private readonly prisma: PrismaService) {}

  // Função de Validação de regra de negócio (STATUS x PROGRESSO)
  private validarRegraStatusProgresso(status: string, progresso: number) {
    if (status === 'NAO_INICIADA' && progresso !== 0) {
      throw new BadRequestException(
        'Ações Não Iniciadas devem ter o progresso em 0%.',
      );
    }
    if (status === 'EM_ANDAMENTO' && (progresso <= 0 || progresso >= 100)) {
      throw new BadRequestException(
        'Ações Em Andamento devem ter o progresso entre 1% e 99%.',
      );
    }
    if (status === 'CONCLUIDA' && progresso !== 100) {
      throw new BadRequestException(
        'Ações Concluídas devem ter o progresso em 100%.',
      );
    }
    // O status ATRASADA permite qualquer progresso definido pelo gestor.
  }

  private async recalcularProgressoPai(paiId: number) {
    const subAcoes = await this.prisma.acao.findMany({
      where: { acaoPaiId: paiId },
    });

    let progressoMedio = 0;

    if (subAcoes.length > 0) {
      const somaProgressos = subAcoes.reduce(
        (acc, curr) => acc + (curr.progresso || 0),
        0,
      );
      progressoMedio = Math.round(somaProgressos / subAcoes.length);
    }

    let statusCalculado: any = undefined;
    if (progressoMedio === 100) statusCalculado = 'CONCLUIDA';
    else if (progressoMedio > 0 && progressoMedio < 100)
      statusCalculado = 'EM_ANDAMENTO';

    await this.prisma.acao.update({
      where: { id: paiId },
      data: {
        progresso: progressoMedio,
        ...(statusCalculado && { status: statusCalculado }),
      },
    });
  }

  async create(createAcaoDto: any): Promise<any> {
    const { prazo, usuarioId, roleLogado, status, progresso, ...rest } =
      createAcaoDto;

    // 🛡️ Valida a regra de negócio antes de salvar
    const statusFinal = status || 'NAO_INICIADA';
    const progressoFinal = progresso ? Number(progresso) : 0;
    this.validarRegraStatusProgresso(String(statusFinal), progressoFinal);

    const dataParaSalvar: any = {
      ...rest,
      status: statusFinal,
      progresso: progressoFinal,
    };

    if (roleLogado === 'SECRETARIO' && usuarioId) {
      dataParaSalvar.responsavelId = Number(usuarioId);
    }

    if (prazo) dataParaSalvar.prazo = new Date(prazo as string);

    const novaAcao = await this.prisma.acao.create({
      data: dataParaSalvar,
    });

    if (novaAcao.acaoPaiId) {
      await this.recalcularProgressoPai(Number(novaAcao.acaoPaiId));
    }

    if (usuarioId) {
      const idParaHistorico = novaAcao.acaoPaiId
        ? Number(novaAcao.acaoPaiId)
        : novaAcao.id;
      const prefixo = novaAcao.acaoPaiId
        ? `Etapa '${novaAcao.titulo}'`
        : 'Projeto principal';

      await this.prisma.evento.create({
        data: {
          tipo: TipoEvento.CRIACAO,
          descricao: `${prefixo} criado(a) no sistema.`,
          acaoId: idParaHistorico,
          usuarioId: Number(usuarioId),
        },
      });
    }

    return novaAcao;
  }

  async findAll(filtros: any): Promise<any[]> {
    const where: any = {};

    const { roleLogado, usuarioIdLogado, secretariaIdLogado } = filtros;

    if (roleLogado && String(roleLogado) === 'SECRETARIO') {
      const respId = usuarioIdLogado ? Number(usuarioIdLogado) : undefined;
      const secId =
        secretariaIdLogado &&
        secretariaIdLogado !== 'undefined' &&
        secretariaIdLogado !== 'null'
          ? Number(secretariaIdLogado)
          : undefined;

      const orConditions: any[] = [];
      if (respId) orConditions.push({ responsavelId: respId });
      if (secId) orConditions.push({ secretariaId: secId });

      if (orConditions.length > 0) {
        where.OR = orConditions;
      } else {
        where.id = -1;
      }
    }

    if (filtros.secretariaId && filtros.secretariaId !== 'TODAS') {
      where.secretariaId = Number(filtros.secretariaId);
    }
    if (filtros.eixoId && filtros.eixoId !== 'TODOS') {
      where.eixoId = Number(filtros.eixoId);
    }
    if (filtros.odsId && filtros.odsId !== 'TODOS') {
      where.odsId = Number(filtros.odsId);
    }
    if (filtros.status && filtros.status !== 'TODOS') {
      where.status = filtros.status;
    }

    if (filtros.acaoPaiId === undefined) {
      where.acaoPaiId = null;
    } else if (filtros.acaoPaiId !== 'all') {
      where.acaoPaiId = Number(filtros.acaoPaiId);
    }

    return this.prisma.acao.findMany({
      where,
      include: {
        secretaria: true,
        eixo: true,
        ods: true,
        responsavel: {
          select: { id: true, nome: true, email: true, role: true },
        },
        subAcoes: {
          include: {
            responsavel: { select: { nome: true } },
          },
        },
        eventos: {
          include: { usuario: { select: { nome: true, fotoPerfil: true } } },
          orderBy: { criadoEm: 'desc' },
        },
      },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number): Promise<any> {
    const acao = await this.prisma.acao.findUnique({
      where: { id },
      include: {
        secretaria: true,
        eixo: true,
        ods: true,
        responsavel: {
          select: { id: true, nome: true, email: true, role: true },
        },
        alertas: true,
        eventos: true,
        subAcoes: {
          include: {
            responsavel: { select: { nome: true } },
            secretaria: { select: { sigla: true } },
          },
        },
      },
    });

    if (!acao) throw new NotFoundException('Ação não encontrada.');
    return acao;
  }

  async update(id: number, updateAcaoDto: any): Promise<any> {
    const { usuarioId, roleLogado, ...dadosParaAtualizar } = updateAcaoDto;

    const acaoAntiga = await this.prisma.acao.findUnique({ where: { id } });
    if (!acaoAntiga) throw new NotFoundException('Ação não encontrada.');

    if (
      roleLogado === 'SECRETARIO' &&
      acaoAntiga.responsavelId !== Number(usuarioId)
    ) {
      throw new UnauthorizedException(
        'Você não tem permissão para editar esta ação.',
      );
    }

    // 🛡️ Valida a regra de negócio se o status ou progresso forem alterados
    const novoStatus =
      dadosParaAtualizar.status !== undefined
        ? dadosParaAtualizar.status
        : acaoAntiga.status;
    const novoProgresso =
      dadosParaAtualizar.progresso !== undefined
        ? Number(dadosParaAtualizar.progresso)
        : acaoAntiga.progresso;

    this.validarRegraStatusProgresso(String(novoStatus), novoProgresso);

    const acaoAtualizada = await this.prisma.acao.update({
      where: { id },
      data: dadosParaAtualizar,
    });

    const alteracoes: string[] = [];
    if (
      dadosParaAtualizar.titulo &&
      dadosParaAtualizar.titulo !== acaoAntiga.titulo
    )
      alteracoes.push('Título');
    if (
      dadosParaAtualizar.descricao &&
      dadosParaAtualizar.descricao !== acaoAntiga.descricao
    )
      alteracoes.push('Descrição');
    if (
      dadosParaAtualizar.status &&
      dadosParaAtualizar.status !== acaoAntiga.status
    )
      alteracoes.push('Status');
    if (
      dadosParaAtualizar.progresso !== undefined &&
      dadosParaAtualizar.progresso !== acaoAntiga.progresso
    )
      alteracoes.push('Progresso');
    if (
      dadosParaAtualizar.metaQuantitativa &&
      dadosParaAtualizar.metaQuantitativa !== acaoAntiga.metaQuantitativa
    )
      alteracoes.push('Meta');
    if (
      dadosParaAtualizar.indicador &&
      dadosParaAtualizar.indicador !== acaoAntiga.indicador
    )
      alteracoes.push('Indicador');

    if (alteracoes.length > 0 && usuarioId) {
      const idParaHistorico = acaoAntiga.acaoPaiId
        ? Number(acaoAntiga.acaoPaiId)
        : id;
      const prefixo = acaoAntiga.acaoPaiId
        ? `[Etapa: ${acaoAntiga.titulo}] `
        : '';

      await this.prisma.evento.create({
        data: {
          tipo:
            alteracoes.includes('Status') && alteracoes.length === 1
              ? TipoEvento.STATUS_MUDANCA
              : TipoEvento.ATUALIZACAO,
          descricao: `${prefixo}Alterou: ${alteracoes.join(', ')}`,
          dadosAntigos: JSON.stringify({
            titulo: acaoAntiga.titulo,
            status: acaoAntiga.status,
            progresso: acaoAntiga.progresso,
          }),
          dadosNovos: JSON.stringify(dadosParaAtualizar),
          acaoId: idParaHistorico,
          usuarioId: Number(usuarioId),
        },
      });
    }

    if (acaoAtualizada.acaoPaiId) {
      await this.recalcularProgressoPai(Number(acaoAtualizada.acaoPaiId));
    }

    return acaoAtualizada;
  }

  async remove(
    id: number,
    usuarioId?: number,
    roleLogado?: string,
  ): Promise<any> {
    const acaoAntiga = await this.findOne(id);

    if (
      roleLogado === 'SECRETARIO' &&
      acaoAntiga.responsavelId !== Number(usuarioId)
    ) {
      throw new UnauthorizedException(
        'Você não tem permissão para excluir esta ação.',
      );
    }

    const acaoExcluida = await this.prisma.acao.delete({ where: { id } });

    if (acaoAntiga.acaoPaiId) {
      await this.recalcularProgressoPai(Number(acaoAntiga.acaoPaiId));
      if (usuarioId) {
        await this.prisma.evento.create({
          data: {
            tipo: TipoEvento.ATUALIZACAO,
            descricao: `Sub-ação excluída: '${acaoAntiga.titulo}'`,
            acaoId: acaoAntiga.acaoPaiId,
            usuarioId: Number(usuarioId),
          },
        });
      }
    }
    return acaoExcluida;
  }
}
