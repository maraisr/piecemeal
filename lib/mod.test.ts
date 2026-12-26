import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import * as piecemeal from './mod.ts';

test('exports', () => {
	assert.equal(typeof piecemeal, 'object');
	assert.equal(typeof piecemeal.generate, 'function');
});

test('the root resolves to the Node adapter', () => {
	assert.equal(import.meta.resolve('piecemeal'), import.meta.resolve('piecemeal/node'));
});

for (const condition of ['browser', 'worker', 'workerd']) {
	test(`the ${condition} condition takes precedence over node`, () => {
		const url = execFileSync(process.execPath, [
			`--conditions=${condition}`,
			'--input-type=module',
			'--eval',
			`console.log(import.meta.resolve('piecemeal'))`,
		]);
		assert.equal(url.toString().trim(), import.meta.resolve('piecemeal/worker'));
	});
}
