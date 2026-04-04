import { Global, Module } from '@nestjs/common';
import { AppLoggerService } from './logger/app.logger.service';
import { LoggerMiddleware } from './middleware/logger.middleware';
import { RequestContextService } from './request.context.service';

@Global()
@Module({
  providers: [RequestContextService, AppLoggerService, LoggerMiddleware],
  exports: [RequestContextService, AppLoggerService, LoggerMiddleware],
})
export class CommonModule {}