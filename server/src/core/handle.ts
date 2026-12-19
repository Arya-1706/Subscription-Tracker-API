import type { Request, RequestHandler, Response } from 'express';
import { z, type ZodType } from 'zod';
import { AppError } from './AppError';

type Schema = { body?: ZodType; query?: ZodType; params?: ZodType };
type Out<T> = T extends ZodType ? z.output<T> : undefined;

export class Reply {
  constructor(
    readonly status: number,
    readonly data?: unknown,
    readonly meta?: unknown,
  ) {}
}

export const created = (data: unknown) => new Reply(201, data);
export const noContent = () => new Reply(204);
export const list = (data: unknown[], meta: unknown) => new Reply(200, data, meta);

export interface Ctx<S extends Schema> {
  body: Out<S['body']>;
  query: Out<S['query']>;
  params: Out<S['params']>;
  /** Throws 401 when the route forgot `authorize`. */
  userId: string;
  req: Request;
  res: Response;
}

export function handle<S extends Schema>(
  schema: S,
  fn: (ctx: Ctx<S>) => unknown,
): RequestHandler {
  return async (req, res) => {
    const ctx = {
      body: schema.body?.parse(req.body),
      query: schema.query?.parse(req.query),
      params: schema.params?.parse(req.params),
      req,
      res,
      get userId() {
        if (!req.userId) throw AppError.unauthorized();
        return req.userId;
      },
    } as Ctx<S>;

    const result = await fn(ctx);

    if (res.headersSent) return;
    if (result === undefined) return void res.status(204).end();

    const r = result instanceof Reply ? result : new Reply(200, result);

    if (r.status === 204) return void res.status(204).end();

    res.status(r.status).json({
      success: true,
      data: r.data,
      ...(r.meta ? { meta: r.meta } : {}),
    });
  };
}