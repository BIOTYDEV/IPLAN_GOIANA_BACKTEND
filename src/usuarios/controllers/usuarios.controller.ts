import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import type { Response } from 'express';
import { UsuariosService } from '../service/usuarios.service';
import { CreateUsuarioDto } from '../dto/create-usuario.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  criar(@Body() createUsuarioDto: CreateUsuarioDto): Promise<any> {
    return this.usuariosService.criarUsuario(createUsuarioDto);
  }

  @Get()
  listarTodos(): Promise<any[]> {
    return this.usuariosService.listarUsuarios();
  }

  @Get(':id')
  buscarUm(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.usuariosService.buscarPorId(id);
  }

  @Patch(':id')
  atualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateData: any,
  ): Promise<any> {
    return this.usuariosService.atualizarUsuario(id, updateData);
  }

  @Delete(':id')
  deletar(@Param('id', ParseIntPipe) id: number): Promise<any> {
    return this.usuariosService.deletarUsuario(id);
  }

  // ========================================================
  // ROTAS DE UPLOAD E VISUALIZAÇÃO DE FOTO
  // ========================================================

  @Post(':id/foto')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  uploadFoto(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new Error('Nenhum arquivo enviado.');
    // Mudamos a chamada aqui para a função nova!
    return this.usuariosService.atualizarFotoPerfil(id, file.filename);
  }

  @Get('foto/:imagem')
  getFoto(@Param('imagem') imagem: string, @Res() res: Response) {
    return res.sendFile(join(process.cwd(), 'uploads', imagem));
  }
}
