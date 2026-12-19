import { randomUUID } from 'node:crypto';
import pinoHttp from 'pino-http';
import { logger } from '../core/logger';

const SAFE_ID = /^[A-Za-z0-9_-]{8,64}$/;

export const requestLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers['x-request-id'];
    const id = typeof incoming === 'string' && SAFE_ID.test(incoming)
      ? incoming
      : randomUUID();

    res.setHeader('x-request-id', id);
    return id;
  },
  autoLogging: {
    ignore: (req) => (req.url ?? '').endsWith('/health'),
  },
  customLogLevel: (_req, res, err) =>
    err || res.statusCode >= 500
      ? 'error'
      : res.statusCode >= 400
        ? 'warn'
        : 'info',
});