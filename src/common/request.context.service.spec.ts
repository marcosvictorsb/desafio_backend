import { RequestContextService } from './request.context.service';

describe('RequestContextService', () => {
  let service: RequestContextService;

  beforeEach(() => {
    service = new RequestContextService();
  });

  it('should return undefined when there is no context', () => {
    expect(service.getRequestId()).toBeUndefined();
  });

  it('should keep requestId inside run callback', () => {
    let captured: string | undefined;

    service.run('req-123', () => {
      captured = service.getRequestId();
    });

    expect(captured).toBe('req-123');
  });
});
