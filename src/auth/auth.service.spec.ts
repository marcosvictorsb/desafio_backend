import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AppLoggerService } from '../common/logger/app.logger.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

describe('AuthService', () => {
  let service: AuthService;

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockLogger = {
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: AppLoggerService,
          useValue: mockLogger,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should login successfully with valid credentials', async () => {
    const dto: LoginDto = { username: 'admin', password: 'admin123' };
    mockJwtService.sign.mockReturnValue('mock-token');

    await expect(service.login(dto)).resolves.toEqual({ access_token: 'mock-token' });
    expect(mockJwtService.sign).toHaveBeenCalledWith({ username: 'admin', sub: '1' });
    expect(mockLogger.log).toHaveBeenCalledWith(
      'Login attempt for user admin',
      AuthService.name,
    );
    expect(mockLogger.log).toHaveBeenCalledWith(
      'Login successful for user admin',
      AuthService.name,
    );
  });

  it('should throw UnauthorizedException with invalid credentials', async () => {
    const dto: LoginDto = { username: 'admin', password: 'wrong' };

    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    expect(mockJwtService.sign).not.toHaveBeenCalled();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'Invalid credentials for user admin',
      AuthService.name,
    );
  });
});
