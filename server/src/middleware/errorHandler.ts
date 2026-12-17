import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (
  err: Error,
  _req: Request, //_req is unused so we prefix with _ to avoid error
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) { //errors we threw on purpose
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  // errors raised by Express itself, for example a request body that is not valid JSON
  const status = (err as { status?: number }).status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    res.status(status).json({ message: 'Invalid request' });
    return;
  }

  console.error(err);//logs real error for you to read
  res.status(500).json({ message: 'Internal server error' });
};