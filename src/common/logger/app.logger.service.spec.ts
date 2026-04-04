import { Logger } from '@nestjs/common';
import { AppLoggerService } from './app.logger.service';

describe('AppLoggerService', () => {
  const requestContext = {
    getRequestId: jest.fn(),
  };

  let service: AppLoggerService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AppLoggerService(requestContext as never);
  });

  it('should log with request id prefix when context exists', () => {
    requestContext.getRequestId.mockReturnValue('abc-123');
    const spy = jest.spyOn(Logger.prototype, 'log').mockImplementation();

    service.log('message', 'TestContext');

    expect(spy).toHaveBeenCalledWith('[abc-123] message', 'TestContext');
    spy.mockRestore();
  });

  it('should log without prefix when request id is missing', () => {
    requestContext.getRequestId.mockReturnValue(undefined);
    const spy = jest.spyOn(Logger.prototype, 'log').mockImplementation();

    service.log('message', 'TestContext');

    expect(spy).toHaveBeenCalledWith('message', 'TestContext');
    spy.mockRestore();
  });
});
