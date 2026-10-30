const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

export const getPagination = (limit?: number, offset?: number) => ({
    take: Math.min(Math.max(limit ?? DEFAULT_PAGE_SIZE, 1), MAX_PAGE_SIZE),
    skip: Math.max(offset ?? 0, 0),
});
