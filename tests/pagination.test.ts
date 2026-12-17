import { describe, expect, it } from 'vitest';
import { collectAsync, paginateCursor, paginateLink, paginateOffset, parseLinkHeader } from '../src/index';

describe('offset pagination', () => {
  it('stops on short page', async () => {
    const pages = [[1, 2], [3, 4], [5]];
    const fetcher = async (p: number) => pages[p] ?? [];
    const out = await collectAsync(paginateOffset(fetcher, { pageSize: 2 }));
    expect(out).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('cursor pagination', () => {
  it('follows cursors to exhaustion', async () => {
    const fetcher = async (cursor: string | null) => {
      if (cursor === null) return { items: ['a', 'b'], nextCursor: 'c2' };
      return { items: ['c'], nextCursor: null };
    };
    expect(await collectAsync(paginateCursor(fetcher))).toEqual(['a', 'b', 'c']);
  });
});

describe('Link headers', () => {
  it('parses RFC-5988 links', () => {
    const links = parseLinkHeader('<https://x.test/p2>; rel="next", <https://x.test/p9>; rel="last"');
    expect(links.next).toBe('https://x.test/p2');
    expect(links.last).toBe('https://x.test/p9');
  });

  it('paginates via Link headers', async () => {
    const fetchPage = async (url: string | null) => {
      if (url === null) {
        return { items: [1], headers: new Headers({ link: '<https://x.test/2>; rel="next"' }) };
      }
      return { items: [2], headers: new Headers() };
    };
    expect(await paginateLink(fetchPage)).toEqual([1, 2]);
  });
});
