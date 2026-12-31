/// <reference types="vitest" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';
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

// En dev, critical.css no se inyecta (solo se inlinea en el build) y sin sus
// variables CSS el tema base queda sin color de fondo/texto. Lo cargamos como
// hoja de estilos normal para que dev se parezca a producción.
function devCriticalCss() {
	const criticalCssPath = path.resolve(__dirname, 'src', 'critical.css');
	return {
		name: 'dev-critical-css',
		apply: 'serve',
		transformIndexHtml() {
			if (!fs.existsSync(criticalCssPath)) return [];
			return [{
				tag: 'link',
				attrs: { rel: 'stylesheet', href: '/src/critical.css' },
				injectTo: 'head-prepend',
			}];
		},
	};
}

export default defineConfig({
	test: {
		globals: true,
		environment: 'jsdom',
		exclude: ['**/node_modules/**', '**/NoWorries-clean/**', '**/dist/**'],
		coverage: {
			provider: 'v8',
			reportsDirectory: './coverage',
			thresholds: {
				lines: 40,
				branches: 30,
				functions: 35,
				statements: 40,
			},
		},
	},
	base: '/',
	plugins: [
		react(),
		inlineCriticalCss(),
		devCriticalCss(),
		...(process.env.ANALYZE === '1'
			? [visualizer({
				filename: 'dist/stats.html',
				open: false,
				gzipSize: true,
				brotliSize: true,
			})]
			: []),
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
				if (id.includes('node_modules/react-dom') || id.includes('node_modules/react') || id.includes('node_modules/react-router')) return 'vendor-react';
					// Lucide icons
					if (id.includes('node_modules/lucide-react')) return 'vendor-icons';
				},
			},
		},
	}
});
