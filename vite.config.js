/// <reference types="vitest" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function inlineCriticalCss() {
	const criticalCssPath = path.resolve(__dirname, 'src', 'critical.css');
	return {
		name: 'inline-critical-css',
		enforce: 'post',
		apply: 'build',
		transformIndexHtml(html) {
			if (!fs.existsSync(criticalCssPath)) return html;
			const criticalCss = fs.readFileSync(criticalCssPath, 'utf-8');
			const appCssRegex = /<link[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*\/?>/i;
			const match = html.match(appCssRegex);
			if (!match) return html;
			const href = match[1];
			const asyncLink = `<link rel="stylesheet" crossorigin href="${href}" media="print" onload="this.media='all';this.onload=null" fetchpriority="high" />\n\t\t<noscript><link rel="stylesheet" crossorigin href="${href}" /></noscript>`;
			return html.replace(appCssRegex, `<style>${criticalCss}</style>\n\t\t${asyncLink}`);
		},
	};
}

function serveEclipseStatic() {
	return {
		name: 'eclipse-static-dev',
		configureServer(server) {
			server.middlewares.use((req, res, next) => {
				const url = (req.url || '').split('?')[0].replace(/\/+$/, '');
				if (url === '/eclipse-agosto-2026' || url === '/eclipse-agosto-2026.html') {
					const filePath = path.resolve(__dirname, 'public', 'eclipse-agosto-2026.html');
					if (fs.existsSync(filePath)) {
						const content = fs.readFileSync(filePath, 'utf-8');
						res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
						res.end(content);
						return;
					}
				}
				next();
			});
		},
	};
}

export default defineConfig({
	test: {
		globals: true,
		environment: 'jsdom',
	},
	base: '/',
	plugins: [
		react(),
		inlineCriticalCss(),
		serveEclipseStatic(),
	],
	server: {
		cors: true,
		headers: { 'Cross-Origin-Embedder-Policy': 'credentialless' },
		allowedHosts: ['localhost', '127.0.0.1', '.noworries.gift'],
	},
	resolve: {
		extensions: ['.jsx', '.js', '.tsx', '.ts', '.json'],
		alias: [
			{ find: '@', replacement: '/src' }
		]
	},
	build: {
		rollupOptions: {
			external: ['@babel/parser', '@babel/traverse', '@babel/generator', '@babel/types'],
			output: {
				manualChunks: (id) => {
					// Gift catalog data — separated so catalog updates don't bust app-code cache
					if (id.includes('data/gifts.json') || id.includes('data/secondary-gifts-es.json')) return 'data-gifts';
					// Framer Motion — heavy animation library, own chunk
					if (id.includes('node_modules/framer-motion')) return 'vendor-motion';
					// Radix UI primitives
					if (id.includes('node_modules/@radix-ui')) return 'vendor-radix';
					// i18n
					if (id.includes('node_modules/i18next') || id.includes('node_modules/react-i18next')) return 'vendor-i18n';
					// React core + router
					if (id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) return 'vendor-react';
					// Lucide icons
					if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
				},
			},
		},
	}
});
