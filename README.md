# sdk-pagination-iter

AsyncIterable auto-paginators for offset, cursor, and RFC-5988 `Link` header APIs. Built with TypeScript for TypeScript SDK primitives, auth, telemetry, and developer tooling, it is zero-runtime-dependency and exercised entirely offline in tests.

## Problem

List endpoints paginate three incompatible ways. These generators unify them behind `for await`, stopping on short pages, null cursors, or missing next links.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { paginateOffset, collectAsync } from './src/index';
const all = await collectAsync(paginateOffset(fetchPage, { pageSize: 50 }));
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Offset mode stops on a short/empty page; cursor mode follows `nextCursor`; Link mode parses `rel="next"` from headers. `collectAsync` drains with an optional limit.

## Usage

```ts
for await (const item of paginateCursor(fetchCursor)) { handle(item); }
```

## License

Apache-2.0. See [LICENSE](LICENSE).
