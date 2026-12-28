/** Visual settings and keyed movement must preserve the original editor. */
import { test, expect, type Locator } from '@playwright/test';
import { observeTransitions } from '../helpers/transition-samples';

async function trackDraft(input: Locator, value: string) {
    await input.focus();
    const original = await input.evaluateHandle((node: HTMLInputElement) => {
        node.setSelectionRange(2, 6);
        return node;
    });
    return async () => {
        await expect(input).toHaveValue(value);
        await expect(input).toBeFocused();
        const selection = await input.evaluate((node: HTMLInputElement, previous) =>
            [node === previous, node.selectionStart, node.selectionEnd], original);
        expect(selection).toEqual([true, 2, 6]);
    };
}

// A visual preference can change programmatically while the user edits.
function changeSetting(control: Locator) {
    return control.evaluate((node: HTMLButtonElement) => node.click());
}

for (const change of ['layout', 'mode'] as const) {
    test(`transition ${change} changes preserve the draft, child state, focus and selection`, async ({ page }, info) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.setViewportSize({ width: 390, height: 1000 });
        await page.goto('/control-layout.html?behavior');
        await page.getByLabel('Fixture scheme', { exact: true }).selectOption('dark');
        await page.getByLabel('Fixture direction', { exact: true }).selectOption('rtl');
        const section = page.locator('[data-transition-continuity]');
        const input = section.getByRole('textbox', { name: 'Plan note', exact: true });
        const layout = section.getByRole('button', { name: 'Toggle layout animation', exact: true });
        const mode = section.getByRole('button', { name: 'Toggle overlap mode', exact: true });
        if (change === 'mode') await layout.click();
        await input.fill('Keep this draft');
        const save = section.getByRole('button', { name: 'Save locally', exact: true });
        await save.click();
        await save.click();
        const expectDraft = await trackDraft(input, 'Keep this draft');
        for (let cycle = 0; cycle < 2; cycle++) {
            await changeSetting(change === 'layout' ? layout : mode);
            await expectDraft();
            await expect(section.locator('[data-draft-saves]')).toHaveText('2 saves');
        }
        await section.screenshot({ path: info.outputPath(`transition-${change}.png`), animations: 'disabled' });
        expect(errors).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    });
}

test('disabling layout during a reorder stops movement and preserves the focused draft', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/control-layout.html?behavior');
    const section = page.locator('[data-layout-cancellation]');
    const input = section.getByRole('textbox', { name: 'Coastal draft', exact: true });
    const first = section.getByRole('textbox').first();
    const reverse = section.getByRole('button', { name: 'Reverse plan order', exact: true });
    const toggle = section.getByRole('button', { name: 'Toggle reorder motion', exact: true });
    const movement = () => section.evaluate(root => root.getAnimations({ subtree: true }).filter(animation =>
        animation instanceof CSSTransition && animation.transitionProperty === 'translate' &&
        ['running', 'paused'].includes(animation.playState)).length);
    await input.fill('Keep the coastal plan');
    const expectDraft = await trackDraft(input, 'Keep the coastal plan');

    // Both keyed frames must move in opposite directions. Capture their native
    // transitions when React writes the final style, before a late transitionrun.
    const read = await observeTransitions(page, {
        trigger: '[data-layout-cancellation] .faye-ui-presence-content',
        attributes: ['style'],
        property: 'translate',
        holdAtMidpoint: true,
    });
    await changeSetting(reverse);
    await expect(first).toHaveAccessibleName('Garden draft');
    const moves = await read();
    expect(moves).toHaveLength(2);
    const distances = moves.map(({ duration, samples }) => {
        expect(duration).toBeGreaterThan(0);
        const delta = samples[2]!.top - samples[0]!.top;
        expect(Math.abs(delta)).toBeGreaterThan(0.5);
        return delta;
    });
    expect(distances[0]! * distances[1]!).toBeLessThan(0);
    await expect.poll(movement).toBe(2);
    await changeSetting(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(movement).toBe(0);
    await expectDraft();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toggle.click();
    await reverse.click();
    await expect(first).toHaveAccessibleName('Coastal draft');
    await expect.poll(movement).toBe(0);
    await expect(input).toHaveValue('Keep the coastal plan');
});
