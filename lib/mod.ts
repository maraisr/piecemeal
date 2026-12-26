export type Dict<T> = Record<string, T>;

export type Abortable = { aborted: boolean };

export type Headers = Dict<string | ReadonlyArray<string>>;
export type Payload<T> = { data: T; headers: Headers };

export type Options = {
	boundary?: string;
};

/*#__INLINE__*/
function message(payload: any, headers: Headers) {
	const returns = [''];

	for (let key in headers) returns.push(`${key}: ${headers[key]}`);

	returns.push('', String(payload), '');

	return returns.join('\r\n');
}

/*#__INLINE__*/
function is_raw(data: any): data is Payload<any> {
	return 'headers' in data && 'data' in data;
}

/**
 * Passing the iterable, a boundary and a write method — this function allows
 * you to build out custom runtimes. Each `write` call is expect to flush
 * something to a transport.
 *
 * Note! You are expected to send the correct headers.
 *
 * ```plain
 * connection: keep-alive
 * content-type: multipart/mixed;boundary="<boundary>"
 * transfer-encoding: chunked
 * ```
 *
 * @example
 *
 * ```ts
 * const data = iterable();
 * const boundary = '-';
 *
 * res.setHeaders({
 *   connection: 'keep-alive',
 *   'content-type': `multipart/mixed;boundary="${boundary}"`,
 *   'transfer-encoding': 'chunked',
 * });
 *
 * generate(
 *   data,
 *   boundary,
 *   chunk => res.write(chunk)
 * );
 *
 * res.end();
 * ```
 *
 * ---
 *
 * There is also a 4th argument that can abort the looping, and _loosly_
 * implements the {@link AbortController} api. But only the `aborted: boolean`
 * property is required.
 *
 * @example
 *
 * ```ts
 * const abortSignal = new AbortController();
 *
 * generate(
 *    data,
 *    boundary,
 *    writer,
 *    abortSignal.signal
 * );
 *
 * // client canceled?
 * abortSignal.abort();
 *
 * // generate will now cease.
 * ```
 */
export async function generate<T extends any>(
	iterator: AsyncIterableIterator<T> | IterableIterator<T>,
	boundary: string,
	write: (chunk: string) => Promise<any> | any,
	abort?: Abortable,
): Promise<void> {
	await write(`--${boundary}`);

	for await (let data of iterator) {
		if (abort && abort.aborted) break;

		let payload: any = data,
			headers;
		let dtype = typeof data;

		if (data === null) payload = '';
		else if (dtype === 'object') {
			if (is_raw(data)) {
				headers = data.headers;
				payload = data.data;
			} else {
				headers = { 'content-type': 'application/json;charset=utf-8' };
				payload = JSON.stringify(data);
			}
		} else if (dtype !== 'string') {
			payload = String(data);
		}

		headers = headers || { 'content-type': 'text/plain' };

		await write(message(payload, headers) + `--${boundary}`);
	}

	await write(`--\r\n`);
}
