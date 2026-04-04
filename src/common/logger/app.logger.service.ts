import { Injectable, Logger } from '@nestjs/common';
import { RequestContextService } from '../request.context.service';

@Injectable()
export class AppLoggerService {
  private readonly logger = new Logger();

  constructor(private readonly requestContext: RequestContextService) {}

  private format(message: string): string {
    const requestId = this.requestContext.getRequestId();
    return requestId ? `[${requestId}] ${message}` : message;
  }

  log(message: string, context?: string): void {
    this.logger.log(this.format(message), context);
  }

  warn(message: string, context?: string): void {
    this.logger.warn(this.format(message), context);
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(this.format(message), trace, context);
  }

  debug(message: string, context?: string): void {
    this.logger.debug(this.format(message), context);
  }
}