// Cards are in rows of 2 or 3, so these sizes fill every row of a full page.
export const LIST_PAGE_SIZE = 12;
// For sections that share a page with others.
export const SECTION_PAGE_SIZE = 6;

export interface PageInfo {
  total: number;
  page: number;
  pageCount: number;
}

/**
 * Which page to show. A page past the end gives the last one, e.g. after its
 * only entry is deleted.
 */
export function getPageInfo(
  total: number,
  requestedPage: number,
  pageSize: number,
): PageInfo {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return { total, page: Math.min(requestedPage, pageCount), pageCount };
}

/** One page of a list that is already loaded. */
export function getListPage<T>(
  entries: T[],
  requestedPage: number,
  pageSize: number,
): PageInfo & { entries: T[] } {
  const info = getPageInfo(entries.length, requestedPage, pageSize);
  const start = (info.page - 1) * pageSize;
  return { ...info, entries: entries.slice(start, start + pageSize) };
}
