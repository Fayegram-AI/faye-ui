import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4175';

export default defineConfig({
    testDir: './tests/rsc',
    forbidOnly: true,
    use: {
        baseURL,
        launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    },
    webServer: {
        command: 'next start tests/next --hostname 127.0.0.1 --port 4175',
        url: baseURL,
    },
});
