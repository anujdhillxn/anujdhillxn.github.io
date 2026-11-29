import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	optimizeDeps: {
		// ions-rs loads its .wasm from beside its own module, which pre-bundling would move away from it.
		exclude: ['ions-rs']
	}
});
