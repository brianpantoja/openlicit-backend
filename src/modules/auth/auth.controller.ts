import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Get,
  UseGuards,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import type { Request } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from '../users/users.service';
import { JwtPayload } from './jwt.strategy';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() data: RegisterDto) {
    const { access_token, user } = await this.authService.register(data);
    return { message: 'Registro exitoso', access_token, user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const { access_token, user } = await this.authService.login(loginDto);
    return { message: 'Login exitoso', access_token, user };
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt')) // o tu JwtAuthGuard si lo prefieres
  async me(@Req() req: Request) {
    const userPayload = req.user as JwtPayload;
    const userId = userPayload.sub;

    const user = await this.usersService.findById(userId, {
      relations: ['company'],
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      company: user.company,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout() {
    return { message: 'Logout exitoso (elimina el token en el cliente)' };
  }
}
