import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('should be defined', () => {
    const config = {
      get: jest.fn().mockReturnValue('secret'),
    } as unknown as ConfigService;

    const strategy = new JwtStrategy(config);
    expect(strategy).toBeDefined();
  });

  it('should validate payload and map user data', async () => {
    const config = {
      get: jest.fn().mockReturnValue('secret'),
    } as unknown as ConfigService;

    const strategy = new JwtStrategy(config);

    await expect(
      strategy.validate({ sub: '1', username: 'admin' }),
    ).resolves.toEqual({ userId: '1', username: 'admin' });
  });
});
