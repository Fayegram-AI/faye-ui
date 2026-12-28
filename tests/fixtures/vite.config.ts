import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const here = (entry: string) => fileURLToPath(new URL(entry, import.meta.url));

// Separate documents keep reset styles out of the structural tests.
export default defineConfig({
    root: here('.'),
    plugins: [react()],
    build: {
        rolldownOptions: {
            input: [here('control-layout.html'), here('structural.html')],
        },
    },
});
