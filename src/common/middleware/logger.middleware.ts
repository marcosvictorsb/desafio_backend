import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { AppLoggerService } from '../logger/app.logger.service';
import { RequestContextService } from '../request.context.service';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly fallbackLogger = new Logger('HTTP');

  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: AppLoggerService,
  ) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = req.header('x-request-id') || randomUUID();
    const { method, originalUrl, ip } = req;
    const userAgent = req.get('user-agent') || '';
    const start = Date.now();

    res.setHeader('x-request-id', requestId);

    this.requestContext.run(requestId, () => {
      res.on('finish', () => {
        const { statusCode } = res;
        const duration = Date.now() - start;
        this.logger.log(
          `${method} ${originalUrl} ${statusCode} - ${duration}ms | ${ip} | ${userAgent}`,
          'HTTP',
        );
      });

      res.on('close', () => {
        if (!res.writableEnded) {
          const duration = Date.now() - start;
          this.fallbackLogger.warn(
            `[requestId=${requestId}] ${method} ${originalUrl} aborted - ${duration}ms | ${ip} | ${userAgent}`,
          );
        }
      });

      next();
    });
  }
}
