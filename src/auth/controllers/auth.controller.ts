import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Body,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { AuthService } from '../services/auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Req() req: Request) {
    return this.authService.login(req.user);
  }

  // ========================================================
  // ROTAS ABERTAS (Não exigem Token JWT)
  // ========================================================

  @Post('esqueci-senha')
  @HttpCode(HttpStatus.OK)
  async esqueciSenha(@Body('email') email: string) {
    return this.authService.solicitarRedefinicaoSenha(email);
  }

  @Post('redefinir-senha')
  @HttpCode(HttpStatus.OK)
  async redefinirSenha(
    @Body('email') email: string,
    @Body('token') token: string,
    @Body('novaSenha') novaSenha: string,
  ) {
    return this.authService.redefinirSenha(email, token, novaSenha);
  }
}
