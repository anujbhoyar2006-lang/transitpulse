import type { Request } from 'express';
import { z, ZodError, type ZodTypeAny } from 'zod';
import { AppError } from '../errors/AppError.js';

export function parse<T extends ZodTypeAny>(schema: T, data: unknown): z.infer<T> {
  try {
    return schema.parse(data);
  } catch (err) {
    if (err instanceof ZodError) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
    }
    throw err;
  }
}

export const uuidParam = z.string().uuid();
export const parseBody = <T extends ZodTypeAny>(s: T, req: Request) => parse(s, req.body);
export const parseQuery = <T extends ZodTypeAny>(s: T, req: Request) => parse(s, req.query);
export const parseParam = (req: Request, name: string) => parse(uuidParam, req.params[name]);
