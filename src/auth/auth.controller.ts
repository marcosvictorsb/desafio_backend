import { Controller, Post, Body } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Autentica o usuario e retorna um token JWT' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 201,
    description: 'Login realizado com sucesso.',
    schema: {
      example: {
        access_token: '<jwt-token>',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Credenciais invalidas.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}