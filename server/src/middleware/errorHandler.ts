import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';

export const errorHandler = (
  err: Error,
  _req: Request, //_req is unused so we prefix with _ to avoid error
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) { //checks whether this error was created from our class that separates error we throw on purpose
    res.status(err.statusCode).json({ message: err.message });
    return;
  }
  console.error(err);//logs real error for you to read
  res.status(500).json({ message: 'Internal server error' });
};