import { test, expect } from '@playwright/test';
import http from 'node:http';

test('SSR streams then hydrates without recoverable errors', async ({ page }) => {
    const failures: string[] = [];
    page.on('console', message => {
        if (message.type() === 'error')
            failures.push(message.text());
    });
    page.on('pageerror', error => failures.push(error.message));
    const icon = await page.request.get('http://127.0.0.1:4174/favicon.ico');
    expect(icon.status()).toBe(200);
    expect(icon.headers()['content-type']).toBe('image/svg+xml');
    expect(await icon.text()).toContain('<svg');
    await page.goto('http://127.0.0.1:4174/?scheme=dark');
    await expect(page.getByTestId('streamed-content')).toContainText('Stream complete');
    await page.getByRole('button', { name: 'Open server-rendered dialog' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(failures).toEqual([]);
});
test('concurrent SSR requests keep their own initial theme', async ({ request }) => { const [light, dark] = await Promise.all([request.get('http://127.0.0.1:4174/?scheme=light'), request.get('http://127.0.0.1:4174/?scheme=dark')]); expect(await light.text()).toContain('data-faye-ui-scheme="light"'); expect(await dark.text()).toContain('data-faye-ui-scheme="dark"'); expect(light.headers()['content-security-policy']).not.toEqual(dark.headers()['content-security-policy']); });
test('an actual disconnected stream releases its request resource and a retry hydrates', async ({ page, request }) => {
    const endpoint = 'http://127.0.0.1:4174/__fixture__/resources';
    const before = await (await request.get(endpoint)).json();
    await new Promise<void>((resolve, reject) => {
        const req = http.get('http://127.0.0.1:4174/?scheme=dark', {
            headers: { 'X-Fixture-Stream': 'hold' },
        }, response => {
            response.once('data', () => { response.destroy(); resolve(); });
            response.on('error', () => {});
        });
        req.on('error', reject);
    });
    await expect.poll(async () => (await (await request.get(endpoint)).json()).aborted).toBeGreaterThan(before.aborted);
    await page.goto('http://127.0.0.1:4174/?scheme=light');
    await expect(page.getByTestId('streamed-content')).toContainText('Stream complete');
    await page.getByRole('button', { name: 'Open server-rendered dialog' }).click();
    await expect(page.getByRole('dialog', { name: 'Hydrated interaction' })).toBeVisible();
    await expect.poll(async () => (await (await request.get(endpoint)).json()).active).toBe(0);
});
test('server markup and theme remain usable before JavaScript runs', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
        const page = await context.newPage();
        await page.goto('http://127.0.0.1:4174/?scheme=dark');
        await expect(page.getByRole('heading', { name: 'The same system, server first.' })).toBeVisible();
        await expect(page.getByLabel('Server-rendered field')).toHaveValue('Stable markup');
        expect(await page.locator('html').evaluate(node => getComputedStyle(node).getPropertyValue('--faye-ui-color-surface').trim())).toBe('#202431');
    } finally { await context.close(); }
});
