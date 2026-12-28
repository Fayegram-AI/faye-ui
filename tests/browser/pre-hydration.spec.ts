import { expect, test } from '@playwright/test';

for (const label of ['Early office city', 'Early controlled destination', 'Early uncontrolled destination', 'Early controlled text', 'Early uncontrolled text', 'Early controlled notes', 'Early uncontrolled notes']) {
    test(`pre-hydration edit survives store initialization: ${label}`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        let release!: () => void, requests = 0;
        const gate = new Promise<void>(resolve => { release = resolve; });
        await page.route('**/assets/*.js', async route => { requests++; await gate; await route.continue(); });
        try {
            await page.goto('http://127.0.0.1:4174/', { waitUntil: 'commit' });
            const form = page.getByTestId('early-input-form'), input = page.getByLabel(label, { exact: true });
            await expect(input).toBeVisible();
            await expect(form).not.toHaveAttribute('data-hydrated', 'true');
            await input.fill('Ber');
            await input.evaluate(node => (node as HTMLInputElement).setSelectionRange(1, 1));
            expect(requests).toBeGreaterThan(0);
            release();
            await expect(form).toHaveAttribute('data-hydrated', 'true');
            await expect(input).toHaveValue('Ber');
            await expect(input).toBeFocused();
            expect(await input.evaluate(node => [(node as HTMLInputElement).selectionStart, (node as HTMLInputElement).selectionEnd])).toEqual([1, 1]);
            await expect(page.getByTestId('early-city-value')).toHaveText('Oslo');
            if (await input.getAttribute('role') === 'combobox') await expect(input).toHaveAttribute('aria-expanded', 'false');
            // An unrelated provider render must not merely postpone the reset.
            await page.getByRole('button', { name: 'Toggle scheme', exact: true }).click();
            await expect(input).toHaveValue('Ber');
            await input.fill('Berlin');
            if (label === 'Early office city') {
                await expect(page.getByTestId('early-city-value')).toHaveText('Oslo');
                await page.getByRole('option', { name: 'Berlin', exact: true }).click();
                await expect(page.getByTestId('early-city-value')).toHaveText('Berlin');
            }
            await page.getByRole('button', { name: 'Inspect early values', exact: true }).click();
            const values = JSON.parse((await page.getByTestId('early-form-values').textContent())!);
            const key = { 'Early office city': 'city', 'Early controlled destination': 'query', 'Early uncontrolled destination': 'destination', 'Early controlled text': 'text', 'Early uncontrolled text': 'native', 'Early controlled notes': 'notes', 'Early uncontrolled notes': 'nativeNotes' }[label]!;
            expect(values[key]).toBe('Berlin');
            await page.getByRole('button', { name: 'Replace controlled values', exact: true }).click();
            await expect(page.getByLabel('Early office city', { exact: true })).toHaveValue('Stockholm');
            await expect(page.getByLabel('Early controlled destination', { exact: true })).toHaveValue('Tokyo');
            await expect(page.getByLabel('Early controlled text', { exact: true })).toHaveValue('Authoritative');
            expect(errors).toEqual([]);
        } finally { release(); }
    });
}

test('a controlled caller can reject a pre-hydration query edit', async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/assets/*.js', async route => { await gate; await route.continue(); });
    try {
        await page.goto('http://127.0.0.1:4174/', { waitUntil: 'commit' });
        const input = page.getByLabel('Caller-owned destination', { exact: true });
        await input.fill('Ber');
        release();
        await expect(page.getByTestId('early-input-form')).toHaveAttribute('data-hydrated', 'true');
        await expect(input).toHaveValue('Oslo');
        await expect(page.getByTestId('suggestion-requests')).toBeEmpty();
    } finally { release(); }
});

for (const [label, source, opens] of [
    ['Suggested office', 'city', true], ['Suggested destination', 'text', true],
    ['Canceled suggestions', 'cancel', false], ['Controlled suggestions', 'controlled', false],
] as const) {
    test(`focused recovery requests suggestions once and respects the owner for ${label}`, async ({ page }) => {
        let release!: () => void;
        const gate = new Promise<void>(resolve => { release = resolve; });
        await page.route('**/assets/*.js', async route => { await gate; await route.continue(); });
        try {
            await page.goto('http://127.0.0.1:4174/', { waitUntil: 'commit' });
            const input = page.getByLabel(label, { exact: true });
            const other = page.getByLabel(source === 'city' ? 'Suggested destination' : 'Suggested office', { exact: true });
            await other.fill('Stock');
            await input.fill('Ber');
            await input.evaluate(node => (node as HTMLInputElement).setSelectionRange(1, 2));
            release();
            await expect(page.getByTestId('suggestion-requests')).toHaveText(source + '/input-change');
            await expect(input).toHaveAttribute('aria-expanded', String(opens));
            await expect(input).toBeFocused();
            await expect(input).toHaveValue('Ber');
            await expect(other).toHaveValue('Stock');
            await expect(other).toHaveAttribute('aria-expanded', 'false');
            if (opens) await expect(page.getByRole('option', { name: 'Berlin' })).toBeVisible();
            expect(await input.evaluate((node: HTMLInputElement) => [node.selectionStart, node.selectionEnd])).toEqual([1, 2]);
            expect(await page.getByTestId('early-input-form').evaluate((form: HTMLFormElement) => new FormData(form).get('office'))).toBe('Oslo');
        } finally { release(); }
    });
}
