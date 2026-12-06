import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const request = context.switchToHttp().getRequest<{ method: string; originalUrl?: string; url?: string }>();
    const response = context.switchToHttp().getResponse<{ statusCode: number }>();
    const started = Date.now();
    const path = (request.originalUrl || request.url || '').split('?')[0];

    return next.handle().pipe(
      tap(() => {
        this.logger.log(`${request.method} ${path} ${response.statusCode} ${Date.now() - started}ms`);
      }),
    );
  }
}
