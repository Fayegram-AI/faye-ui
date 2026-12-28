import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        include: ['tests/react/**/*.test.tsx'],
        setupFiles: ['tests/react/setup.ts'],
        css: true,
        maxWorkers: 2,
    },
});
