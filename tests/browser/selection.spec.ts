import { expect, test, type Locator } from '@playwright/test';

const frame = (item: Locator) => item.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight]);
const surface = (item: Locator) => item.evaluate(el => getComputedStyle(el).backgroundColor);
const underline = (item: Locator) => item.evaluate(el => {
    const after = getComputedStyle(el, '::after');
    return after.content === 'none' ? 'none' : after.borderBlockEndStyle;
});

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/control-layout.html?selection');
});

test('pressed surfaces remain visible after focus moves without adding a line or resizing', async ({ page }) => {
    for (const name of ['Pin', 'Star', 'Repeat', 'Bold', 'Saved', 'Track']) {
        const button = page.getByRole('button', { name, exact: true });
        const target = name === 'Saved' ? button.locator('..') : button;
        const before = await frame(target);
        const idle = await surface(target);
        await button.press('Space');
        await button.blur();
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        await expect.poll(() => surface(target), { message: name }).not.toBe(idle);
        expect(await underline(target)).toBe('none');
        expect(await frame(target)).toEqual(before);
        await button.press('Space');
        await button.blur();
        await expect(button).toHaveAttribute('aria-pressed', 'false');
        await expect.poll(() => surface(target)).toBe(idle);
    }
});

test('a shared underline respects local choices and uses the same frame in all states', async ({ page }) => {
    const mute = page.getByRole('button', { name: 'Mute' });
    const size = await frame(mute);
    expect(await underline(mute)).toBe('dashed');
    expect(await underline(page.getByRole('button', { name: 'Sound' }))).toBe('none');
    const custom = page.getByRole('button', { name: 'Shuffle' });
    expect(await underline(custom)).toBe('none');
    await expect(custom).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await mute.press('Enter');
    expect(await underline(mute)).toBe('solid');
    expect(await frame(mute)).toEqual(size);
    await mute.press('Enter');
    expect(await underline(mute)).toBe('none');
    expect(await frame(mute)).toEqual(size);
});

test('an explicit tab indicator replaces the selected surface without changing the tab frame', async ({ page }) => {
    const tab = page.getByRole('tab', { name: 'Today' });
    const size = await frame(tab);
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(await surface(tab)).not.toBe('rgba(0, 0, 0, 0)');
    expect(await underline(tab)).toBe('none');
    await page.getByRole('checkbox', { name: 'Tab indicator' }).check();
    await expect(page.locator('.faye-ui-tabs-indicator')).toBeVisible();
    await expect(tab).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    expect(await frame(tab)).toEqual(size);
});
