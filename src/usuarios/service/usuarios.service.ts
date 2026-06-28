/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUsuarioDto } from '../dto/create-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  async criarUsuario(data: CreateUsuarioDto): Promise<any> {
    const usuarioExistente = await this.prisma.usuario.findUnique({
      where: { email: data.email },
    });

    if (usuarioExistente) {
      throw new ConflictException(
        'Já existe um usuário cadastrado com este e-mail.',
      );
    }

    const saltRounds = 10;
    const senhaHash = await bcrypt.hash(data.senha, saltRounds);

    delete (data as any).senha;

    const novoUsuario = await this.prisma.usuario.create({
      data: {
        ...data,
        senhaHash,
      },
    });

    return this.removerSenha(novoUsuario);
  }

  async listarUsuarios(): Promise<any[]> {
    const usuarios = await this.prisma.usuario.findMany();
    return usuarios.map((user) => this.removerSenha(user));
  }

  async buscarPorId(id: number): Promise<any> {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    return this.removerSenha(usuario);
  }

  async buscarPorEmailParaAuth(email: string) {
    return this.prisma.usuario.findUnique({
      where: { email },
    });
  }

  // --- MÉTODOS: ATUALIZAR E DELETAR ---

  async atualizarUsuario(id: number, data: any): Promise<any> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    // Se o usuário quiser trocar o e-mail, verifica se o novo e-mail já está em uso
    if (data.email && data.email !== usuario.email) {
      const emailEmUso = await this.prisma.usuario.findUnique({
        where: { email: data.email },
      });
      if (emailEmUso) {
        throw new ConflictException(
          'Este e-mail já está em uso por outro usuário.',
        );
      }
    }

    // Se uma nova senha foi enviada, fazemos o hash dela
    if (data.senha && data.senha.trim() !== '') {
      data.senhaHash = await bcrypt.hash(data.senha, 10);
      delete data.senha;
    } else {
      // Se a senha veio vazia, removemos do objeto para não apagar a senha atual no banco
      delete data.senha;
    }

    const usuarioAtualizado = await this.prisma.usuario.update({
      where: { id },
      data,
    });

    return this.removerSenha(usuarioAtualizado);
  }

  async deletarUsuario(id: number): Promise<any> {
    const usuario = await this.prisma.usuario.findUnique({ where: { id } });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    await this.prisma.usuario.delete({
      where: { id },
    });

    return { message: 'Usuário removido com sucesso.' };
  }

  private removerSenha(usuario: any): any {
    delete usuario.senhaHash;
    return usuario;
  }

  async atualizarFotoPerfil(id: number, caminhoFoto: string) {
    return await (this.prisma as any).usuario.update({
      where: { id },
      data: { fotoPerfil: caminhoFoto },
    });
  }
}
