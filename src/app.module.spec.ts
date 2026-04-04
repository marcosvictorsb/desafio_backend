import { MiddlewareConsumer } from '@nestjs/common';
import { AppModule } from './app.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';

describe('AppModule', () => {
  it('should be defined', () => {
    expect(AppModule).toBeDefined();
  });

  it('should apply LoggerMiddleware to all routes', () => {
    const appModule = new AppModule();
    const forRoutes = jest.fn();
    const apply = jest.fn().mockReturnValue({ forRoutes });

    appModule.configure({ apply } as unknown as MiddlewareConsumer);

    expect(apply).toHaveBeenCalledWith(LoggerMiddleware);
    expect(forRoutes).toHaveBeenCalledWith('*');
  });
});
