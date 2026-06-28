import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // <-- Importado aqui!
import { MailerModule } from '@nestjs-modules/mailer';
import { ScheduleModule } from '@nestjs/schedule';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { AuthModule } from './auth/auth.module';
import { SecretariasModule } from './secretarias/secretarias.module';
import { EixosModule } from './eixos/eixos.module';
import { OdsModule } from './ods/ods.module';
import { AcoesModule } from './acoes/acoes.module';
import { AlertasModule } from './alertas/alertas.module';
import { EventosModule } from './eventos/eventos.module';
import { RelatoriosModule } from './relatorios/relatorios.module';

@Module({
  imports: [
    // 1. Inicia o ConfigModule globalmente para ler variáveis de ambiente
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 2. Disparador de E-mails
    MailerModule.forRoot({
      transport: {
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
          user: 'ayla.schroeder@ethereal.email',
          pass: 'HSEFrxtw3Gbms2uxKs',
        },
      },
      defaults: {
        from: '"iPlan Goiana" <noreply@goiana.pe.gov.br>',
      },
    }),

    // 3. Agendador de Tarefas (Cron)
    ScheduleModule.forRoot(),

    // 4. Módulos do Sistema
    PrismaModule,
    UsuariosModule,
    AuthModule,
    SecretariasModule,
    EixosModule,
    OdsModule,
    AcoesModule,
    AlertasModule,
    EventosModule,
    RelatoriosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
