export interface PageOptions {
  page: number;
  limit: number;
  skip: number;
  search: string;
  sort: string;
  order: 1 | -1;
}

export interface PageResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const toPositiveInt = (value: unknown, fallback: number): number => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

export const parsePageQuery = (
  query: Record<string, unknown>,
  allowedSort: string[],
  defaultSort = 'createdAt'
): PageOptions => {
  const page = toPositiveInt(query.page, 1);
  const limit = Math.min(toPositiveInt(query.limit, 10), 100);
  const search = typeof query.search === 'string' ? query.search.trim() : '';
  const sort =
    typeof query.sort === 'string' && allowedSort.includes(query.sort)
      ? query.sort
      : defaultSort;
  const order = query.order === 'asc' ? 1 : -1;

  return { page, limit, skip: (page - 1) * limit, search, sort, order };
};

export const buildPageResult = <T>(
  data: T[],
  total: number,
  options: PageOptions
): PageResult<T> => ({
  data,
  total,
  page: options.page,
  limit: options.limit,
  totalPages: Math.ceil(total / options.limit),
});

export const escapeRegex = (text: string): string =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');