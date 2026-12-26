import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const proxy = {
        '/__dev/yahoo-symbol-search': {
            target: 'https://query1.finance.yahoo.com',
            changeOrigin: true,
            secure: false,
            headers: { 'User-Agent': 'Mozilla/5.0 ValhallaMarketTerminal/0.1' },
            rewrite: (path) => path.replace(/^\/__dev\/yahoo-symbol-search/, '/v1/finance/search'),
        },
        '/api': {
            target: env.BACKEND_URL || 'http://127.0.0.1:3001',
            changeOrigin: true,
        },
    };
    return {
        plugins: [react()],
        server: { proxy },
        preview: { proxy },
    };
});
