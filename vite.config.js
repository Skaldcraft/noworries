import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
	base: '/',
	plugins: [
		react()
	],
	server: {
		cors: true,
		headers: { 'Cross-Origin-Embedder-Policy': 'credentialless' },
		allowedHosts: true,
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
