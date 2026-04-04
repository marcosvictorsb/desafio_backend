import { Logger } from '@nestjs/common';
import { EventEmitter } from 'events';
import { AppLoggerService } from '../logger/app.logger.service';
import { LoggerMiddleware } from './logger.middleware';
import { RequestContextService } from '../request.context.service';

describe('LoggerMiddleware', () => {
  const requestContext = {
    run: jest.fn((_requestId: string, callback: () => void) => callback()),
  };

  const logger = {
    log: jest.fn(),
  };

  let middleware: LoggerMiddleware;

  beforeEach(() => {
    jest.clearAllMocks();
    middleware = new LoggerMiddleware(
      requestContext as unknown as RequestContextService,
      logger as unknown as AppLoggerService,
    );
  });

  it('should set x-request-id and log on finish', () => {
    const req = {
      header: jest.fn().mockReturnValue('req-1'),
      get: jest.fn().mockReturnValue('jest-agent'),
      method: 'GET',
      originalUrl: '/products',
      ip: '127.0.0.1',
    };

    const res = new EventEmitter() as EventEmitter & {
      statusCode: number;
      writableEnded: boolean;
      setHeader: jest.Mock;
    };

    res.statusCode = 200;
    res.writableEnded = true;
    res.setHeader = jest.fn();

    const next = jest.fn();

    middleware.use(req as never, res as never, next);
    res.emit('finish');

    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', 'req-1');
    expect(requestContext.run).toHaveBeenCalledWith('req-1', expect.any(Function));
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining('GET /products 200 -'),
      'HTTP',
    );
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('should log warning on aborted response', () => {
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();

    const req = {
      header: jest.fn().mockReturnValue('req-2'),
      get: jest.fn().mockReturnValue('jest-agent'),
      method: 'POST',
      originalUrl: '/orders',
      ip: '127.0.0.1',
    };

    const res = new EventEmitter() as EventEmitter & {
      statusCode: number;
      writableEnded: boolean;
      setHeader: jest.Mock;
    };

    res.statusCode = 499;
    res.writableEnded = false;
    res.setHeader = jest.fn();

    middleware.use(req as never, res as never, jest.fn());
    res.emit('close');

    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('[requestId=req-2]'));
    warnSpy.mockRestore();
  });
});
