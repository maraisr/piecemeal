import type { ServerResponse } from 'http';

import type { Options } from './mod.ts';
import { generate } from './mod.ts';

export * from './mod.ts';

/**
 * Streams an iterable to a {@link ServerResponse} for a node runtime.
 *
 * Returns a pipe method you can you use to async run the iterator, not blocking
 * the response.
 *
 * @example
 *
 * ```ts
 * const data = iterable();
 *
 * const { pipe } = stream(
 *   data,
 *   { status: 418 },
 *   { boundary: '-' }
 * );
 *
 * nonBlocking(
 *   pipe(res)
 * );
 * ```
 * ```
 */
export function stream<T extends any>(
	data: AsyncIterableIterator<T> | IterableIterator<T>,
	options: Options = {},
): {
	pipe(res: ServerResponse): Promise<void>;
} {
	const boundary = options.boundary || '-';

	async function pipe(res: ServerResponse) {
		res.setHeader('connection', 'keep-alive');
		res.setHeader('content-type', `multipart/mixed;boundary="${boundary}"`);
		res.setHeader('transfer-encoding', 'chunked');
		res.flushHeaders();

		let ended = false;
		res.once('close', () => (ended = true));

		await generate(data, boundary, res.write.bind(res), {
			get aborted() {
				return ended;
			},
		});

		res.end();
	}

	return {
		pipe,
	};
}
