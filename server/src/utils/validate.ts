import { ApiError } from './ApiError';

const ID_REGEX = /^[0-9a-fA-F]{24}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// exactly 24 hex characters, nothing else
export const isValidId = (value: unknown): value is string =>
  typeof value === 'string' && ID_REGEX.test(value);

export const isFilledText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

// YYYY-MM-DD and a real calendar day (2026-02-31 is rejected)
export const isValidDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

// missing or empty means "not sent"; sent but wrong means 400
export const optionalId = (value: unknown, label: string): string | undefined => {
  if (value === undefined || value === '') return undefined;
  if (!isValidId(value)) throw new ApiError(400, `${label} is not a valid id`);
  return value;
};

export const optionalDate = (value: unknown, label: string): string | undefined => {
  if (value === undefined || value === '') return undefined;
  if (!isValidDate(value)) throw new ApiError(400, `${label} must look like YYYY-MM-DD`);
  return value;
};