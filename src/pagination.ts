export type PageFetcher<T> = (page: number) => Promise<T[]>;

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export type CursorFetcher<T> = (cursor: string | null) => Promise<CursorPage<T>>;

export function parseLinkHeader(header: string | null): Record<string, string> {
  const links: Record<string, string> = {};
  if (!header) return links;
  const pattern = /<([^>]+)>\s*;\s*rel="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(header)) !== null) {
    links[match[2]] = match[1];
  }
  return links;
}

export async function* paginateOffset<T>(
  fetcher: PageFetcher<T>,
  options: { startPage?: number; pageSize?: number } = {},
): AsyncGenerator<T> {
  let page = options.startPage ?? 0;
  const pageSize = options.pageSize;
  for (;;) {
    const items = await fetcher(page);
    for (const item of items) yield item;
    if (items.length === 0) return;
    if (pageSize !== undefined && items.length < pageSize) return;
    page += 1;
  }
}

export async function* paginateCursor<T>(
  fetcher: CursorFetcher<T>,
): AsyncGenerator<T> {
  let cursor: string | null = null;
  for (;;) {
    const page = await fetcher(cursor);
    for (const item of page.items) yield item;
    cursor = page.nextCursor;
    if (cursor === null) return;
  }
}

export function headerNextUrl(headers: Headers | Record<string, string>): string | null {
  const raw = headers instanceof Headers ? headers.get('link') : headers.link ?? headers.Link;
  const links = parseLinkHeader(raw ?? null);
  return links.next ?? null;
}

export async function collectAsync<T>(iterable: AsyncIterable<T>, limit?: number): Promise<T[]> {
  const out: T[] = [];
  for await (const item of iterable) {
    out.push(item);
    if (limit !== undefined && out.length >= limit) break;
  }
  return out;
}

export async function paginateLink<T>(
  fetchPage: (url: string | null) => Promise<{ items: T[]; headers: Headers }>,
  startUrl: string | null = null,
): Promise<T[]> {
  const out: T[] = [];
  let url: string | null = startUrl;
  for (;;) {
    const page = await fetchPage(url);
    out.push(...page.items);
    url = headerNextUrl(page.headers);
    if (url === null) return out;
  }
}
