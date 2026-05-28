import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../models/types';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? err.statusCode : 500;
  const message = isAppError ? err.message : 'Internal server error';
  const isDev = process.env.NODE_ENV !== 'production';

  if (!isAppError) {
    console.error('Unhandled error:', err);
  }

  const response: ApiResponse & { detail?: string; stack?: string } = {
    success: false,
    error: message,
    // In development, expose the real error so you can debug without digging through logs
    ...(isDev && !isAppError && {
      detail: err.message,
      stack: err.stack,
    }),
  };

  res.status(statusCode).json(response);
};
