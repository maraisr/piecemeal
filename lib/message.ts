import type { Payload, Headers } from './mod.ts';

/**
 * A helper method to create the right payload to flush headers and body in an
 * incrementl payload.
 *
 * @example
 *
 * ```ts
 * function* iterable() {
 *    yield raw("hello world", { 'content-type: 'text/plain' });
 * }
 * ```
 */
/*#__INLINE__*/
export const raw = <T extends any>(data: T, headers: Headers = {}): Payload<T> => ({
	data,
	headers,
});
