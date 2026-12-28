import { defineConfig, devices } from '@playwright/test';

const fixtures = '--config tests/fixtures/vite.config.ts';

export default defineConfig({
    testDir: './tests/browser',
    forbidOnly: true,
    retries: 0,
    workers: 2,
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'retain-on-failure',
    },
    webServer: [
        {
            command: `vite build ${fixtures} && vite preview ${fixtures} --host 127.0.0.1 --port 4173 --strictPort`,
            url: 'http://127.0.0.1:4173/control-layout.html',
        },
        {
            command: 'node scripts/build-ssr.mjs && node --conditions=faye-ui-ssr tests/ssr/server.mjs',
            url: 'http://127.0.0.1:4174',
        },
    ],
    projects: [
        { name: 'chromium', use: {
            ...devices['Desktop Chrome'],
            launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
        } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
        { name: 'webkit', use: {
            ...devices['Desktop Safari'],
            launchOptions: { executablePath: process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH },
        } },
    ],
});
