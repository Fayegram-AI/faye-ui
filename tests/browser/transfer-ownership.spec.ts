import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/control-layout.html?transfer'); });

test('rejected transfers retain selection, focus and truthful feedback, then allow a retry', async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 950 });
    await page.getByLabel('Fixture scheme', { exact: true }).selectOption('dark');
    await page.getByLabel('Fixture direction', { exact: true }).selectOption('rtl');
    const fixture = page.locator('[data-transfer-ownership]');
    const choice = fixture.getByRole('checkbox', { name: 'Coastal paths', exact: true });
    const move = fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true });
    await choice.press('Space'); await page.keyboard.press('Tab'); await move.focus(); await move.press('Enter');
    await expect(fixture.locator('[data-transfer-requests]')).toHaveText('1 move request');
    await expect(fixture.locator('[data-transfer-owned-value]')).toHaveText('Saved: none');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toBeEmpty();
    await expect(choice).toBeChecked(); await expect(move).toBeEnabled(); await expect(move).toBeFocused();
    await fixture.screenshot({ path: info.outputPath('transfer-rejection.png') });
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('accept');
    await page.keyboard.press('Tab'); await move.focus(); await move.press('Enter');
    const destination = fixture.getByRole('group', { name: 'Saved places', exact: true });
    await expect(destination).toBeFocused();
    await expect(destination.getByRole('checkbox', { name: 'Coastal paths', exact: true })).not.toBeChecked();
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toHaveText('1 moved to Saved places');
    await expect(destination).toHaveCSS('outline-style', 'dashed');
    await expect(destination.locator('fieldset')).toHaveCSS('outline-style', 'none');
    expect(await fixture.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    await fixture.screenshot({ path: info.outputPath('transfer-accepted.png') });
});

test('deferred transfers wait for the controlled value and preserve a later focus destination', async ({ page }) => {
    const fixture = page.locator('[data-transfer-ownership]');
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('defer');
    await fixture.getByRole('checkbox', { name: 'Coastal paths', exact: true }).press('Space');
    const move = fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true });
    await page.keyboard.press('Tab'); await move.focus(); await move.press('Enter');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toBeEmpty(); await expect(move).toBeFocused();
    const confirm = fixture.getByRole('button', { name: 'Confirm collection update', exact: true });
    await confirm.focus(); await confirm.press('Enter');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toHaveText('1 moved to Saved places');
    await expect(fixture.locator('[data-transfer-owned-value]')).toHaveText('Saved: coast');
    // The confirmation control may become disabled, but focus must not be stolen by the list.
    await expect(fixture.getByRole('group', { name: 'Saved places', exact: true })).not.toBeFocused();
});

test('partial transfer acceptance reports only moved choices and retains the others for retry', async ({ page }) => {
    const fixture = page.locator('[data-transfer-ownership]');
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('partial');
    const source = fixture.getByRole('group', { name: 'Places to explore', exact: true });
    await source.getByRole('checkbox', { name: 'Select all: Places to explore', exact: true }).press('Space');
    const move = fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true });
    await page.keyboard.press('Tab'); await move.focus(); await move.press('Enter');
    await expect(fixture.locator('[data-transfer-owned-value]')).toHaveText('Saved: coast');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toHaveText('1 moved to Saved places');
    await expect(source.getByRole('checkbox', { name: 'Hidden gardens', exact: true })).toBeChecked();
    await expect(source.getByRole('checkbox', { name: 'Unavailable trail', exact: true })).not.toBeChecked();
    await expect(move).toBeEnabled();
});

test('deferred acceptance restores destination focus only while the original interaction is still current', async ({ page }) => {
    const fixture = page.locator('[data-transfer-ownership]');
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('defer');
    await fixture.getByRole('checkbox', { name: 'Coastal paths', exact: true }).press('Space');
    const move = fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true });
    await page.keyboard.press('Tab'); await move.focus(); await move.press('Enter');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toBeEmpty();
    await fixture.getByRole('button', { name: 'Confirm collection update', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(fixture.getByRole('group', { name: 'Saved places', exact: true })).toBeFocused();
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toHaveText('1 moved to Saved places');
});

test('new selection supersedes pending feedback without preventing the application update', async ({ page }) => {
    const fixture = page.locator('[data-transfer-ownership]');
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('defer');
    await fixture.getByRole('checkbox', { name: 'Coastal paths', exact: true }).press('Space');
    await fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true }).press('Enter');
    const garden = fixture.getByRole('checkbox', { name: 'Hidden gardens', exact: true });
    await garden.press('Space');
    await fixture.getByRole('button', { name: 'Confirm collection update', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(fixture.locator('[data-transfer-owned-value]')).toHaveText('Saved: coast');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toBeEmpty();
    await expect(garden).toBeChecked(); await expect(garden).toBeFocused();
});

test('a request without trigger focus cannot claim later document interactions', async ({ page }) => {
    const fixture = page.locator('[data-transfer-ownership]');
    await fixture.getByLabel('Transfer response', { exact: true }).selectOption('defer');
    await fixture.getByRole('checkbox', { name: 'Coastal paths', exact: true }).click();
    await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    // Some browsers leave pointer-activated buttons unfocused. Exercise that state explicitly.
    await fixture.getByRole('button', { name: 'Move selected to Saved places', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toBeEmpty();
    const confirm = fixture.getByRole('button', { name: 'Confirm collection update', exact: true });
    await confirm.focus(); await confirm.press('Enter');
    await expect(fixture.locator('.faye-ui-transfer-announcement')).toHaveText('1 moved to Saved places');
    await expect(fixture.getByRole('group', { name: 'Saved places', exact: true })).not.toBeFocused();
});
