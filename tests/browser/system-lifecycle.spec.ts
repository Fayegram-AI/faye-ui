import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.goto('/control-layout.html?systemLifecycle'); });
const rootFor = (input: Locator) => input.locator('xpath=ancestor::*[contains(@class,"faye-ui-slider-root")]');
async function clickTrack(page: Page, input: Locator) {
    const control = rootFor(input).locator('.faye-ui-slider-control');
    await control.scrollIntoViewIfNeeded();
    const box = (await control.boundingBox())!;
    // Native pointer input reaches the div even when its descendant input is disabled.
    await page.mouse.click(box.x + box.width * .75, box.y + box.height / 2);
}
async function scrub(page: Page, browserName: string) {
    const area = page.getByText('Drag trip length', { exact: true });
    await area.scrollIntoViewIfNeeded(); const box = (await area.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 75, box.y + box.height / 2, { steps: 8 });
    // WebKit's automation backend reports movementX=0 for these native moves.
    // Supply that missing delta separately; this is not physical Safari coverage.
    if (browserName === 'webkit') await page.locator('body').dispatchEvent('pointermove', { pointerId: 1, pointerType: 'mouse', buttons: 1, movementX: 75, movementY: 0, clientX: box.x + box.width / 2 + 75, clientY: box.y + box.height / 2 });
    await page.mouse.up();
}

test('native disabled fieldsets block continuous and discrete track gestures, then recover', async ({ page }) => {
    const continuous = page.getByRole('slider', { name: 'Continuous trip pace' }), discrete = page.getByRole('slider', { name: 'Restricted trip pace' });
    await page.getByRole('button', { name: 'Toggle numeric fieldset' }).click();
    for (const input of [continuous, discrete]) { await expect(input).toBeDisabled(); await clickTrack(page, input); }
    await expect(continuous).toHaveValue('25'); await expect(discrete).toHaveValue('5');
    await expect(page.locator('[data-gesture-counts]')).toHaveText('0 changes · 0 commits');
    expect(await page.locator('[data-gesture-form]').evaluate(node => [...new FormData(node as HTMLFormElement).entries()])).toEqual([]);
    await page.getByRole('button', { name: 'Toggle numeric fieldset' }).click();
    await clickTrack(page, continuous); await expect.poll(async () => Number(await continuous.inputValue())).toBeGreaterThan(60);
    await discrete.press('ArrowRight'); await expect(discrete).toHaveValue('20');
    await page.getByRole('button', { name: 'Reset trip controls' }).click();
    await expect(continuous).toHaveValue('25'); await expect(discrete).toHaveValue('5');
});

test('native disabled fieldsets block number scrubbing and restore ordinary stepping', async ({ page, browserName }) => {
    const input = page.getByRole('textbox', { name: 'Trip length', exact: true });
    await page.getByRole('button', { name: 'Toggle numeric fieldset' }).click();
    await expect(input).toBeDisabled(); await scrub(page, browserName);
    await expect(input).toHaveValue('10'); await expect(page.locator('[data-gesture-counts]')).toHaveText('0 changes · 0 commits');
    await page.getByRole('button', { name: 'Toggle numeric fieldset' }).click();
    await page.getByRole('button', { name: 'Longer trip' }).click(); await expect(input).toHaveValue('11');
    await scrub(page, browserName); await expect.poll(async () => Number(await input.inputValue())).toBeGreaterThan(11);
});

test('fieldset disablement during a slider drag stops later changes and commit', async ({ page }) => {
    const input = page.getByRole('slider', { name: 'Continuous trip pace' }), control = rootFor(input).locator('.faye-ui-slider-control');
    await control.scrollIntoViewIfNeeded(); const box = (await control.boundingBox())!;
    await page.mouse.move(box.x + box.width * .25, box.y + box.height / 2); await page.mouse.down();
    await page.mouse.move(box.x + box.width * .4, box.y + box.height / 2, { steps: 4 });
    await page.locator('[data-gesture-fieldset]').evaluate(node => { (node as HTMLFieldSetElement).disabled = true; });
    await expect(rootFor(input)).toHaveAttribute('data-disabled', '');
    const value = await input.inputValue(), counts = await page.locator('[data-gesture-counts]').innerText();
    await page.mouse.move(box.x + box.width * .9, box.y + box.height / 2, { steps: 5 }); await page.mouse.up();
    await expect(input).toHaveValue(value); await expect(page.locator('[data-gesture-counts]')).toHaveText(counts);
});

test('native legend exceptions and changes to first-legend ownership remain authoritative', async ({ page }) => {
    const first = page.getByRole('slider', { name: 'First legend pace' });
    await expect(first).toBeEnabled(); await clickTrack(page, first); await expect.poll(async () => Number(await first.inputValue())).toBeGreaterThan(60);
    for (const name of ['Second legend pace', 'Nested legend pace']) {
        const input = page.getByRole('slider', { name }); await expect(input).toBeDisabled(); await clickTrack(page, input); await expect(input).toHaveValue('25');
    }
    await page.locator('[data-legend-fieldset]').evaluate(node => node.prepend(Object.assign(document.createElement('legend'), { textContent: 'New first legend' })));
    await expect(rootFor(first)).toHaveAttribute('data-disabled', '');
    const prior = await first.inputValue(); await clickTrack(page, first); await expect(first).toHaveValue(prior);
    await page.locator('[data-legend-fieldset]>legend').first().evaluate(node => node.remove());
    await expect(first).toBeEnabled(); await first.press('Home'); await expect(first).toHaveValue('0');
});

for (const direction of ['ltr', 'rtl']) test(`scrollable tabs reconnect refs, edges and keyboard reveal after render replacement in ${direction}`, async ({ page }) => {
    await page.getByLabel('Fixture direction', { exact: true }).selectOption(direction);
    await page.getByRole('button', { name: 'Replace tab list element' }).click();
    await page.getByRole('button', { name: 'Inspect tab list ref' }).click();
    await expect(page.locator('[data-tab-ref]')).toContainText('SECTION:true;');
    await expect(page.locator('[data-tab-ref]')).toContainText('cleanup DIV, attach SECTION');
    const card = page.locator('[data-live-tab-list]');
    const list = card.getByRole('tablist'), next = card.getByRole('button', { name: 'Scroll to next tabs' }), previous = card.getByRole('button', { name: 'Scroll to previous tabs' });
    await expect(next).toBeEnabled(); await next.click(); await expect(previous).toBeEnabled();
    expect(Math.abs(await list.evaluate(node => node.scrollLeft))).toBeGreaterThan(10);
    await page.getByRole('tab', { name: 'Destination 1', exact: true }).focus(); await page.keyboard.press('End');
    const last = page.getByRole('tab', { name: 'Destination 9', exact: true }); await expect(last).toBeFocused();
    const viewport = (await list.boundingBox())!, tab = (await last.boundingBox())!;
    expect(tab.x).toBeGreaterThanOrEqual(viewport.x - 1); expect(tab.x + tab.width).toBeLessThanOrEqual(viewport.x + viewport.width + 1);
    await page.getByRole('button', { name: 'Replace tab list element' }).click(); await page.getByRole('button', { name: 'Inspect tab list ref' }).click();
    await expect(page.locator('[data-tab-ref]')).toContainText('DIV:true;');
    // Leave enough room for the tabs, but not for tabs plus both arrow controls.
    await previous.focus();
    await list.evaluate(node => {
        node.parentElement!.style.maxInlineSize = 'none';
        node.parentElement!.style.inlineSize = (node.scrollWidth + 4) + 'px';
    });
    await expect(previous).toHaveCount(0);
    await expect(list.getByRole('tab', { selected: true })).toBeFocused();
});

for (const direction of ['ltr', 'rtl']) test(`scrollable tabs track independently changing child collections in ${direction}`, async ({ page }) => {
    await page.getByLabel('Fixture direction', { exact: true }).selectOption(direction);
    const card = page.locator('[data-nested-tab-list]'), list = card.getByRole('tablist');
    const next = card.getByRole('button', { name: 'Scroll to next tabs' }), previous = card.getByRole('button', { name: 'Scroll to previous tabs' });
    await expect(next).toHaveCount(0); await expect(previous).toHaveCount(0);
    await expect.poll(() => list.evaluate(node => node.parentElement!.clientWidth - node.clientWidth)).toBe(0);
    await card.getByRole('button', { name: 'Change tab collection' }).click();
    await expect(card.getByRole('tab')).toHaveCount(9); await expect(next).toBeEnabled();
    await next.click(); await expect(previous).toBeEnabled();
    expect(Math.abs(await list.evaluate(node => node.scrollLeft))).toBeGreaterThan(10);
    await card.getByRole('button', { name: 'Change tab collection' }).click();
    await expect(card.getByRole('tab')).toHaveCount(2);
    await expect(next).toHaveCount(0); await expect(previous).toHaveCount(0);
    await expect.poll(() => list.evaluate(node => node.parentElement!.clientWidth - node.clientWidth)).toBe(0);
});

for (const availability of ['fieldset', 'disabled', 'readonly', 'field']) test(`number scrubbing cancels safely when ${availability} becomes unavailable mid-gesture`, async ({ page, browserName }) => {
    const input = page.getByRole('textbox', { name: 'Trip length', exact: true });
    const root = page.locator('.faye-ui-number-field-root');
    const area = page.getByText('Drag trip length', { exact: true });
    await area.scrollIntoViewIfNeeded(); const box = (await area.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2, { steps: 4 });
    await expect(root).toHaveAttribute('data-scrubbing', '');
    if (availability === 'fieldset') await page.locator('[data-gesture-fieldset]').evaluate(node => { (node as HTMLFieldSetElement).disabled = true; });
    else await page.getByLabel('Number field availability', { exact: true }).selectOption(availability);
    await expect(root).not.toHaveAttribute('data-scrubbing', '');
    await expect.poll(() => page.evaluate(() => document.pointerLockElement === null)).toBe(true);
    const value = await input.inputValue(), counts = await page.locator('[data-gesture-counts]').innerText();
    await page.mouse.up();
    if (availability === 'fieldset') await page.locator('[data-gesture-fieldset]').evaluate(node => { (node as HTMLFieldSetElement).disabled = false; });
    else await page.getByLabel('Number field availability', { exact: true }).selectOption('enabled');
    await page.mouse.move(box.x + box.width / 2 + 90, box.y + box.height / 2, { steps: 4 });
    await expect(input).toHaveValue(value); await expect(page.locator('[data-gesture-counts]')).toHaveText(counts);
    await scrub(page, browserName); await expect.poll(async () => Number(await input.inputValue())).toBeGreaterThan(Number(value));
});

test('canceled number pointer gestures clear scrubbing without committing', async ({ page }) => {
    const area = page.getByText('Drag trip length', { exact: true });
    await area.scrollIntoViewIfNeeded(); const box = (await area.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    await expect(page.locator('.faye-ui-number-field-root')).toHaveAttribute('data-scrubbing', '');
    await page.locator('body').dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse', buttons: 0 });
    await expect(page.locator('.faye-ui-number-field-root')).not.toHaveAttribute('data-scrubbing', '');
    await expect.poll(() => page.evaluate(() => document.pointerLockElement === null)).toBe(true);
    await page.mouse.up(); await expect(page.locator('[data-gesture-counts]')).toHaveText('0 changes · 0 commits');
});

test('number scrubbing releases ownership on window blur and lost pointer lock', async ({ page }) => {
    const area = page.getByText('Drag trip length', { exact: true }), root = page.locator('.faye-ui-number-field-root');
    const input = await page.getByRole('textbox', { name: 'Trip length', exact: true }).elementHandle();
    await area.scrollIntoViewIfNeeded(); const box = (await area.boundingBox())!;
    for (const reason of ['blur', 'lock']) {
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
        await expect(root).toHaveAttribute('data-scrubbing', '');
        // WebKit intentionally does not request pointer lock; it uses blur here.
        await page.evaluate(reason => {
            if (reason === 'lock' && document.pointerLockElement) document.exitPointerLock();
            else window.dispatchEvent(new Event('blur'));
        }, reason);
        await expect(root).not.toHaveAttribute('data-scrubbing', '');
        await expect.poll(() => page.evaluate(() => document.pointerLockElement === null)).toBe(true);
        await page.mouse.up();
    }
    expect(await input!.evaluate(node => node.isConnected)).toBe(true);
    await expect(page.locator('[data-gesture-counts]')).toHaveText('0 changes · 0 commits');
});
