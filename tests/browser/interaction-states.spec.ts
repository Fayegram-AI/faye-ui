import { expect, test, type Locator, type Page } from '@playwright/test';
import { observeTransitions } from '../helpers/transition-samples';

test.beforeEach(async ({ page }) => {
    await page.goto('/control-layout.html?behavior');
    await expect(page.locator('[data-interaction-states-fixture]')).toBeVisible();
});

async function showToast(page: Page) {
    await page.getByRole('button', { name: 'Show notification', exact: true }).click();
    const toast = page.locator('.faye-ui-toast-root');
    await expect(toast).toBeVisible();
    await toast.evaluate(async node => { await Promise.all(node.getAnimations().map(animation => animation.finished.catch(() => {}))); });
    return toast;
}

const paint = (node: Locator) => node.evaluate(element => {
    const style = getComputedStyle(element);
    return { shadow: style.boxShadow, border: style.borderColor, background: style.backgroundColor, color: style.color };
});

test('read-only radios retain keyboard focus without offering hover or press feedback', async ({ page }) => {
    const daily = page.getByRole('radio', { name: 'Read-only daily', exact: true });
    const weekly = page.getByRole('radio', { name: 'Read-only weekly', exact: true });
    await daily.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const before = await paint(daily);
    await daily.hover();
    await page.waitForTimeout(200);
    expect(await paint(daily)).toEqual(before);
    await expect(daily).toHaveCSS('cursor', 'default');
    await page.mouse.down();
    await page.waitForTimeout(200);
    expect(await paint(daily)).toEqual(before);
    await page.mouse.up();
    await expect(daily).not.toBeChecked();
    await expect(weekly).toBeChecked();
    await page.keyboard.press('Tab');
    await weekly.focus();
    await expect(weekly).toHaveCSS('outline-style', 'dashed');
    await weekly.press('ArrowUp');
    await expect(weekly).toBeChecked();
    const unavailable = page.getByRole('radio', { name: 'Unavailable read-only radio', exact: true });
    await expect(unavailable).toBeDisabled();
    await expect(unavailable).toHaveAttribute('data-readonly', '');
    await expect(unavailable).toHaveCSS('cursor', 'not-allowed');
    await unavailable.hover();
    await expect(unavailable).toHaveCSS('box-shadow', 'none');
});

test('custom-rendered disabled toast actions retain disabled appearance and cannot activate', async ({ page }) => {
    const toast = await showToast(page);
    for (const name of ['Unavailable', 'Unavailable dismiss']) {
        const action = toast.getByRole('button', { name, exact: true });
        await expect(action).toHaveAttribute('aria-disabled', 'true');
        await expect(action).toHaveCSS('cursor', 'not-allowed');
        expect(await action.evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThan(1);
        await page.mouse.move(0, 0);
        const before = await paint(action);
        await action.hover();
        await page.waitForTimeout(200);
        expect(await paint(action)).toEqual(before);
        await page.mouse.down();
        await page.waitForTimeout(200);
        expect(await paint(action)).toEqual(before);
        await page.mouse.up();
    }
    await expect(page.locator('[data-fixture-actions]')).toHaveText('0');
    await expect(toast).toBeVisible();
});

for (const direction of ['right', 'left', 'up', 'down'] as const) {
    test(`toast swipe exit continues ${direction} from the release position`, async ({ page }) => {
        await page.getByLabel('Fixture swipe direction', { exact: true }).selectOption(direction);
        const toast = await showToast(page), box = (await toast.boundingBox())!;
        const dx = direction === 'right' ? 120 : direction === 'left' ? -120 : 0;
        const dy = direction === 'down' ? 120 : direction === 'up' ? -120 : 0;
        await page.mouse.move(box.x + 50, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + 50 + dx, box.y + box.height / 2 + dy, { steps: 8 });
        const released = (await toast.boundingBox())!;
        // Read the moving box and its fade at the same point in each real transition.
        // Busy frames can span most of the exit between two animation callbacks.
        const readExit = await observeTransitions(page, {
            trigger: '.faye-ui-toast-root[data-ending-style]',
            attributes: ['data-ending-style'],
            property: 'transform',
            synchronize: ['opacity'],
            fractions: [0, .08, .2, .35, .5, .7, .9, .999],
        });
        await page.mouse.up();
        await expect(toast).toHaveCount(0);
        const exits = await readExit();
        expect(exits).toHaveLength(1);
        const { duration, samples } = exits[0]!;
        expect(duration).toBeGreaterThan(0);
        const sign = dx + dy > 0 ? 1 : -1;
        const travel = samples.map(frame => sign * (dx ? frame.left - released.x : frame.top - released.y));
        expect(Math.abs(travel[0]!)).toBeLessThan(1);
        expect(samples[0]!.opacity).toBeCloseTo(1, 2);
        for (let i = 1; i < samples.length; i++) {
            expect(travel[i]).toBeGreaterThanOrEqual(travel[i - 1]!);
            expect(samples[i]!.opacity).toBeLessThanOrEqual(samples[i - 1]!.opacity);
        }
        const visible = travel.filter((_, i) => samples[i]!.opacity > .1);
        expect(visible.length).toBeGreaterThan(1);
        expect(visible.at(-1)).toBeGreaterThan(20);
        expect(Math.abs(travel.at(-1)! - (dx ? box.width : box.height))).toBeLessThan(1);
        expect(samples.at(-1)!.opacity).toBeLessThan(.01);
    });
}

test('short toast drags return to rest and reduced-motion swipe exits do not animate', async ({ page }) => {
    const toast = await showToast(page), before = (await toast.boundingBox())!;
    await page.mouse.move(before.x + 50, before.y + before.height / 2);
    await page.mouse.down();
    await page.mouse.move(before.x + 75, before.y + before.height / 2, { steps: 5 });
    expect(await page.evaluate(() => getSelection()?.toString())).toBe('');
    await page.mouse.up();
    await expect(toast).toBeVisible();
    await expect.poll(async () => (await toast.boundingBox())!.x).toBeCloseTo(before.x, 1);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(toast).toHaveCSS('transition-duration', '0s, 0s');
    await page.mouse.move(before.x + 50, before.y + before.height / 2);
    await page.mouse.down();
    await page.mouse.move(before.x + 170, before.y + before.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(toast).toHaveCount(0);
});

test('read-only choices and their labels keep neutral feedback until made editable', async ({ page }) => {
    const availability = page.getByLabel('Fixture availability', { exact: true });
    for (const role of ['checkbox', 'switch'] as const) {
        const choice = page.getByRole(role, { name: `Fixture ${role}`, exact: true });
        const label = choice.locator('xpath=ancestor::label');
        await expect(choice).toHaveCSS('cursor', 'default');
        await expect(label).toHaveCSS('cursor', 'default');
        await choice.hover();
        await expect(choice).toHaveCSS('box-shadow', 'none');
        await page.mouse.down();
        await expect(choice).toHaveCSS('box-shadow', 'none');
        await page.mouse.up();
        await availability.focus();
        await page.keyboard.press('Tab');
        if (role === 'switch') await page.keyboard.press('Tab');
        await expect(choice).toBeFocused();
        await choice.press('Space');
        await expect(choice).not.toBeChecked();
        await expect(choice).toHaveCSS('outline-style', 'dashed');
        await availability.selectOption('both');
        await expect(choice).toBeDisabled();
        await expect(choice).toHaveCSS('cursor', 'not-allowed');
        await expect(label).toHaveCSS('cursor', 'not-allowed');
        await availability.selectOption('enabled');
        await choice.click();
        await expect(choice).toBeChecked();
        await expect(choice).toHaveCSS('cursor', 'pointer');
        await availability.selectOption('readonly');
        await label.click();
        await expect(choice).toBeChecked();
    }
    await expect(page.getByRole('radio', { name: 'Read-only daily', exact: true }).locator('xpath=ancestor::label')).toHaveCSS('cursor', 'default');
});

test('read-only number controls suppress unavailable actions in native and custom compositions', async ({ page }) => {
    const availability = page.getByLabel('Fixture availability', { exact: true });
    for (const kind of ['native', 'custom']) {
        const input = page.getByRole('textbox', { name: `Fixture ${kind} quantity`, exact: true });
        const scrub = page.locator(`[data-fixture-scrub="${kind}"]`);
        await expect(scrub).toHaveCSS('cursor', 'default');
        for (const action of ['increase', 'decrease']) {
            const button = page.getByRole('button', { name: `Fixture ${kind} ${action}`, exact: true });
            await expect(button).toHaveAttribute('aria-disabled', 'true');
            await expect(button).toHaveCSS('cursor', 'not-allowed');
            expect(await button.evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThan(1);
            await page.mouse.move(0, 0);
            await button.evaluate(async node => { await Promise.all(node.getAnimations().map(animation => animation.finished.catch(() => {}))); });
            const before = await paint(button);
            await button.hover();
            await page.waitForTimeout(200);
            expect(await paint(button)).toEqual(before);
            await page.mouse.down();
            await page.waitForTimeout(200);
            expect(await paint(button)).toEqual(before);
            await page.mouse.up();
            await expect(input).toHaveValue('5');
        }
        await input.press('ArrowUp');
        await expect(input).toHaveValue('5');
        await expect(input.locator('..')).toHaveCSS('outline-style', 'dashed');
        await availability.selectOption('both');
        await expect(scrub).toHaveCSS('cursor', 'not-allowed');
        await availability.selectOption('enabled');
        await expect(scrub).toHaveCSS('cursor', 'ew-resize');
        const increase = page.getByRole('button', { name: `Fixture ${kind} increase`, exact: true });
        await increase.click();
        await expect(input).toHaveValue('6');
        await expect(increase).toBeDisabled();
        await expect(increase).toHaveCSS('cursor', 'not-allowed');
        await page.getByRole('button', { name: `Fixture ${kind} decrease`, exact: true }).click();
        await expect(input).toHaveValue('5');
        await availability.selectOption('readonly');
    }
});

test('disabled disclosures and toggles remain visibly unavailable and recover when enabled', async ({ page }) => {
    const names = ['Fixture accordion', 'Fixture native disclosure', 'Fixture custom disclosure', 'Fixture unavailable toggle'];
    const initialBoxes = [];
    for (const name of names) {
        const action = page.getByRole('button', { name, exact: true });
        await expect(action).toBeDisabled();
        await expect(action).toHaveCSS('cursor', 'not-allowed');
        expect(await action.evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThan(1);
        await page.mouse.move(0, 0);
        const before = await paint(action);
        await action.hover();
        await page.mouse.down();
        await page.waitForTimeout(200);
        expect(await paint(action)).toEqual(before);
        await page.mouse.up();
        await expect(action).toHaveAttribute(name.includes('toggle') ? 'aria-pressed' : 'aria-expanded', 'false');
        initialBoxes.push(await action.boundingBox());
    }
    await page.getByRole('button', { name: 'Toggle action availability', exact: true }).click();
    for (const [i, name] of names.entries()) {
        const action = page.getByRole('button', { name, exact: true });
        await expect(action).toBeEnabled();
        await expect(action).toHaveCSS('cursor', 'pointer');
        await expect(action).toHaveCSS('opacity', '1');
        const box = (await action.boundingBox())!;
        // DOMRect subtraction can leave a floating-point remainder in Firefox.
        expect(box.width).toBeCloseTo(initialBoxes[i]!.width, 3);
        expect(box.height).toBeCloseTo(initialBoxes[i]!.height, 3);
        await page.keyboard.press('Tab');
        await expect(action).toBeFocused();
        await action.press('Space');
        await expect(action).toHaveAttribute(name.includes('toggle') ? 'aria-pressed' : 'aria-expanded', 'true');
        await expect(action).toHaveCSS('outline-style', 'dashed');
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const name of names.slice(0, 3)) {
        await page.getByRole('button', { name, exact: true }).press('Space');
        await expect(page.getByText(`${name} content`, { exact: true })).not.toBeVisible();
    }
});

test('read-only pickers allow browsing but expose clearing as unavailable', async ({ page }) => {
    const availability = page.getByLabel('Fixture availability', { exact: true });
    for (const kind of ['combobox', 'autocomplete']) {
        const clear = page.getByRole('button', { name: `Fixture ${kind} clear`, exact: true });
        await expect(clear).toBeDisabled();
        await expect(clear).toHaveCSS('cursor', 'not-allowed');
        expect(await clear.evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThan(1);
        await clear.hover();
        await page.mouse.down(); await page.mouse.up();
        await expect(page.getByRole('combobox', { name: `Fixture state ${kind}`, exact: true })).toHaveValue('One');
        await page.getByRole('button', { name: `Fixture ${kind} browse`, exact: true }).click();
        const popup = page.locator(`.faye-ui-${kind}-popup`);
        await expect(popup).toBeVisible();
        await popup.getByRole('option', { name: 'One', exact: true }).click();
        await expect(page.getByRole('combobox', { name: `Fixture state ${kind}`, exact: true })).toHaveValue('One');
        await page.keyboard.press('Escape');
    }
    const select = page.getByRole('combobox', { name: 'Fixture state select', exact: true });
    await select.click();
    await page.locator('.faye-ui-select-popup').getByRole('option', { name: 'Two', exact: true }).click();
    await expect(select).toHaveText('One');
    await page.keyboard.press('Escape');
    await availability.selectOption('both');
    for (const action of [select, ...['combobox', 'autocomplete'].flatMap(kind => ['clear', 'browse'].map(part => page.getByRole('button', { name: `Fixture ${kind} ${part}`, exact: true })))]) {
        await expect(action).toBeDisabled();
        await expect(action).toHaveCSS('cursor', 'not-allowed');
        expect(await action.evaluate(n => Number(getComputedStyle(n).opacity))).toBeLessThan(1);
    }
    await availability.selectOption('enabled');
    for (const kind of ['combobox', 'autocomplete']) {
        await page.getByRole('button', { name: `Fixture ${kind} clear`, exact: true }).click();
        await expect(page.getByRole('combobox', { name: `Fixture state ${kind}`, exact: true })).toHaveValue('');
    }
});

test('disabled surfaces take precedence over read-only tokens for standalone and composed fields', async ({ page }) => {
    const host = page.locator('[data-unavailable-controls-fixture]');
    // The default palette happens to give both states the same surface color.
    // Distinct public token overrides expose precedence in consumer themes.
    await host.evaluate(node => {
        const element = node as HTMLElement;
        element.style.setProperty('--faye-ui-color-disabled-surface', 'rgb(210, 215, 225)');
        element.style.setProperty('--faye-ui-color-readonly-surface', 'rgb(235, 228, 210)');
    });
    const surfaces = [
        page.getByRole('textbox', { name: 'Fixture state input', exact: true }),
        page.getByRole('textbox', { name: 'Fixture state textarea', exact: true }),
        page.getByRole('textbox', { name: 'Fixture state framed input', exact: true }).locator('..'),
        ...['combobox', 'autocomplete'].map(kind => page.getByRole('combobox', { name: `Fixture state ${kind}`, exact: true }).locator('..')),
    ];
    for (const surface of surfaces) await expect(surface).toHaveCSS('background-color', 'rgb(235, 228, 210)');
    await page.getByLabel('Fixture availability', { exact: true }).selectOption('both');
    for (const surface of surfaces) await expect(surface).toHaveCSS('background-color', 'rgb(210, 215, 225)');
    await page.getByLabel('Fixture availability', { exact: true }).selectOption('disabled');
    for (const surface of surfaces) await expect(surface).toHaveCSS('background-color', 'rgb(210, 215, 225)');
});
