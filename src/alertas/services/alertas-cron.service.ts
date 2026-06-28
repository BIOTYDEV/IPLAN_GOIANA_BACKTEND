/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '@nestjs-modules/mailer';
import { TipoAlerta, StatusAlerta } from '../../generated/prisma/client';

@Injectable()
export class AlertasCronService {
  private readonly logger = new Logger(AlertasCronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async verificarPrazosEGerarAlertas() {
    this.logger.debug(
      '🤖 Robô acordou! Lendo configurações globais e verificando obras...',
    );

    const config = (await this.prisma.configuracao.findUnique({
      where: { id: 1 },
    })) || {
      diasAviso: 7,
      notificarSistema: true,
      notificarEmailResp: true,
    };

    const hoje = new Date();
    const dataLimiteAviso = new Date();
    dataLimiteAviso.setDate(hoje.getDate() + Number(config.diasAviso));

    const acoes = await this.prisma.acao.findMany({
      where: {
        status: { not: 'CONCLUIDA' },
        prazo: { not: null },
      },
      include: {
        responsavel: true,
      },
    });

    for (const acao of acoes) {
      if (!acao.prazo || !acao.responsavel || !acao.responsavel.email) continue;

      let tipoAlertaGerado: any = null;
      let mensagemAlerta = '';

      if (acao.prazo < hoje) {
        tipoAlertaGerado = TipoAlerta.ATRASO;
        mensagemAlerta = `A obra/etapa "${acao.titulo}" está com o PRAZO ESTOURADO! A data limite era ${acao.prazo.toLocaleDateString('pt-BR')}.`;
      } else if (acao.prazo >= hoje && acao.prazo <= dataLimiteAviso) {
        tipoAlertaGerado = TipoAlerta.PRAZO;
        mensagemAlerta = `Atenção: Faltam menos de ${config.diasAviso} dias para a entrega da obra/etapa "${acao.titulo}". O prazo é ${acao.prazo.toLocaleDateString('pt-BR')}.`;
      }

      if (tipoAlertaGerado) {
        const alertaExistente = await this.prisma.alerta.findFirst({
          where: {
            acaoId: acao.id,
            tipo: tipoAlertaGerado,
            status: StatusAlerta.PENDENTE,
          },
        });

        if (!alertaExistente && config.notificarSistema) {
          await this.prisma.alerta.create({
            data: {
              mensagem: mensagemAlerta,
              tipo: tipoAlertaGerado,
              usuarioId: acao.responsavel.id,
              acaoId: acao.id,
            },
          });
        }

        if (!alertaExistente && config.notificarEmailResp) {
          await this.mailerService.sendMail({
            to: acao.responsavel.email,
            subject: `🚨 [iPlan Goiana] Cobrança Automática - ${acao.titulo}`,
            html: `
              <div style="font-family: sans-serif; color: #313a70; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 10px;">
                <h2 style="color: ${tipoAlertaGerado === 'ATRASO' ? '#ef4444' : '#f59e0b'};">
                  Aviso do Sistema
                </h2>
                <p>Olá, Secretário(a) <b>${acao.responsavel.nome}</b>,</p>
                <p>${mensagemAlerta}</p>
                <p style="margin-top: 20px; font-size: 14px;">Por favor, acesse o painel da iPlan Goiana e atualize o status da ação o mais rápido possível para conhecimento do Prefeito.</p>
                <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
                <p style="color: #9ca3af; font-size: 12px; text-align: center;">Este é um e-mail automático gerado pelo Robô da iPlan Goiana. Não responda.</p>
              </div>
            `,
          });

          this.logger.log(
            `✅ E-mail de alerta enviado para: ${acao.responsavel.email}`,
          );
        }
      }
    }
  }
}
