import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { LoginDto } from './dto/login.dto';

// Usuário hardcoded para simplicidade (em produção, usar banco de dados)
const MOCK_USER = { id: '1', username: 'admin', password: 'admin123' };

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly logger: AppLoggerService,
  ) {}

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    this.logger.log(`Login attempt for user ${dto.username}`, AuthService.name);

    if (dto.username !== MOCK_USER.username || dto.password !== MOCK_USER.password) {
      this.logger.warn(`Invalid credentials for user ${dto.username}`, AuthService.name);
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const payload = { username: MOCK_USER.username, sub: MOCK_USER.id };
    this.logger.log(`Login successful for user ${dto.username}`, AuthService.name);
    return { access_token: this.jwtService.sign(payload) };
  }
}