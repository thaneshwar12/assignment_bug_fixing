import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { respond } from '../utils/api.js';

export const notFound: RequestHandler = (_req, res) =>
  respond(res, 404, 'Resource not found');

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {

  // ============================================================
  // SECURITY FIX:
  // Log the complete error only on the server.
  // Do NOT expose internal error details to API clients.
  // ============================================================
  req.log?.error(error);

  if (error instanceof ZodError) {
    return respond(res, 422, 'Validation failed', error.flatten());
  }

  if ((error as { code?: number }).code === 11000) {
    return respond(res, 409, 'A record with that value already exists');
  }

  const status = (error as { status?: number }).status ?? 500;

  // ============================================================
  // SECURITY FIX:
  // Avoid returning raw error.message for unexpected server errors.
  // This prevents information disclosure.
  // ============================================================
  if (status >= 500) {
    return respond(res, 500, 'Internal server error');
  }

  // Client errors (4xx) can safely return their message.
  return respond(res, status, error.message);
};