import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
const host = '127.0.0.1';
const port = 9012;

export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			'@': path.resolve(root, 'src'),
		},
	},
	server: {
		host,
		port,
		strictPort: true,
		cors: true,
		headers: {
			'Access-Control-Allow-Origin': '*',
		},
	},
	preview: {
		host,
		port,
		strictPort: true,
		cors: true,
	},
	build: {
		target: 'esnext',
		minify: false,
	},
});
