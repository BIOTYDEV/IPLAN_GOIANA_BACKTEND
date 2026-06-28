/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsuariosService } from '../../usuarios/service/usuarios.service';
import { PrismaService } from '../../prisma/prisma.service';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  async validarUsuario(email: string, senhaPlana: string): Promise<any> {
    const usuario = await this.usuariosService.buscarPorEmailParaAuth(email);

    if (usuario && (await bcrypt.compare(senhaPlana, usuario.senhaHash))) {
      delete (usuario as any).senhaHash;
      return usuario;
    }

    return null;
  }

  login(usuario: any) {
    const payload = {
      sub: usuario.id,
      email: usuario.email,
      role: usuario.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
        fotoPerfil: usuario.fotoPerfil,
      },
    };
  }

  // ========================================================
  // ROTINAS DE RECUPERAÇÃO DE SENHA
  // ========================================================

  async solicitarRedefinicaoSenha(email: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email } });

    if (!usuario) {
      // Retornamos 404 para o Front-End saber que o e-mail não existe
      throw new NotFoundException('E-mail não encontrado na base de dados.');
    }

    // 1. Gera um código de 6 dígitos (Ex: 482910)
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Define a expiração para daqui a 15 minutos
    const expiracao = new Date();
    expiracao.setMinutes(expiracao.getMinutes() + 15);

    // 3. Salva no banco de dados
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        resetToken: codigo,
        resetTokenExpires: expiracao,
      },
    });

    // 4. Dispara o E-mail
    await this.mailerService.sendMail({
      to: usuario.email,
      subject: 'Código de Recuperação - SGPA Goiana',
      html: `
        <div style="font-family: sans-serif; color: #313a70; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 10px;">
          <h2 style="color: #313a70;">Recuperação de Senha</h2>
          <p>Você solicitou a redefinição de senha para o sistema <b>SGPA Goiana</b>.</p>
          <p>Utilize o código de verificação abaixo na tela do sistema:</p>
          
          <div style="background-color: #f4f7f9; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #45b7d1; letter-spacing: 8px; margin: 0; font-size: 36px;">${codigo}</h1>
          </div>
          
          <p style="color: #6b7280; font-size: 14px;">Este código é válido por apenas <b>15 minutos</b>.</p>
          <p style="color: #6b7280; font-size: 12px; margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 15px;">
            Se você não solicitou esta alteração, por favor ignore este e-mail.
          </p>
        </div>
      `,
    });

    return { message: 'Código enviado com sucesso.' };
  }

  async redefinirSenha(email: string, token: string, novaSenhaPlana: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email } });

    // 1. Verifica se o usuário existe e se o código bate
    if (
      !usuario ||
      usuario.resetToken !== token ||
      !usuario.resetTokenExpires
    ) {
      throw new BadRequestException(
        'Código de verificação inválido ou incorreto.',
      );
    }

    // 2. Verifica se o código não expirou (passou de 15 minutos)
    if (new Date() > usuario.resetTokenExpires) {
      throw new BadRequestException(
        'O código expirou. Volte e solicite um novo.',
      );
    }

    // 3. Criptografa a nova senha
    const senhaHash = await bcrypt.hash(novaSenhaPlana, 10);

    // 4. Salva a nova senha e "limpa" os tokens usados
    await this.prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senhaHash,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return { message: 'Sua senha foi redefinida com sucesso.' };
  }
}
