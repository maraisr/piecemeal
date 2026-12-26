import type { UserConfig } from 'tsdown';

const config: UserConfig = {
	entry: {
		index: 'lib/mod.ts',
		node: 'lib/node.ts',
		worker: 'lib/worker.ts',
		message: 'lib/message.ts',
	},
	outDir: '.',
	clean: false,
	format: ['esm', 'cjs'],
	platform: 'neutral',
	target: 'esnext',
	dts: true,
};

export default config;
