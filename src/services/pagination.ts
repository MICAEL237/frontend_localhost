export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export type PaginationMetadata = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export const INITIAL_PAGINATION: PaginationMetadata = {
  page: 1,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : undefined;

export const readPaginationMetadata = (
  value: unknown,
): PaginationMetadata | undefined => {
  const metadata = asRecord(value);
  if (
    !metadata ||
    !Number.isInteger(metadata.page) ||
    !Number.isInteger(metadata.limit) ||
    !Number.isInteger(metadata.total) ||
    !Number.isInteger(metadata.totalPages) ||
    (metadata.page as number) < 1 ||
    (metadata.limit as number) < 1 ||
    (metadata.limit as number) > MAX_PAGE_SIZE ||
    (metadata.total as number) < 0 ||
    (metadata.totalPages as number) < 0
  ) {
    return undefined;
  }

  return {
    page: metadata.page as number,
    limit: metadata.limit as number,
    total: metadata.total as number,
    totalPages: metadata.totalPages as number,
  };
};

export const paginationQuery = (
  page: number,
  limit = DEFAULT_PAGE_SIZE,
) => {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MAX_PAGE_SIZE
  ) {
    throw new Error("Les paramètres de pagination sont invalides.");
  }

  return `?page=${page}&limit=${limit}`;
};

export const readDataArray = (payload: unknown): unknown[] | undefined => {
  const data = asRecord(payload)?.data;
  return Array.isArray(data) ? data : undefined;
};

export const fetchAllPages = async <T>(
  requestPage: (page: number, limit: number) => Promise<Response>,
  getItems: (payload: unknown) => unknown[] | undefined,
  failureMessage: string,
): Promise<T[]> => {
  const limit = MAX_PAGE_SIZE;
  const items: T[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await requestPage(page, limit);
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new Error(failureMessage);
    }

    if (!response.ok) {
      const message = asRecord(payload)?.message;
      throw new Error(typeof message === "string" ? message : failureMessage);
    }

    const pageItems = getItems(payload);
    const pagination = readPaginationMetadata(
      asRecord(payload)?.pagination,
    );
    if (!pageItems || !pagination || pagination.page !== page) {
      throw new Error(failureMessage);
    }

    items.push(...(pageItems as T[]));
    totalPages = pagination.totalPages;
    page += 1;
  }

  return items;
};
