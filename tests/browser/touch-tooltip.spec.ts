import { expect, test, type Locator } from '@playwright/test';

async function pointer(trigger: Locator, type: string, id = 7, x = 20) {
    await trigger.dispatchEvent(type === 'pointerleave' ? 'pointerout' : type, { pointerType: 'touch', pointerId: id, isPrimary: id === 7, clientX: x, clientY: 20, bubbles: true });
}

test.beforeEach(async ({ page }) => { await page.goto('/control-layout.html?behavior'); });

for (const type of ['pointermove', 'pointercancel', 'pointerleave']) {
    test(`an unrelated ${type} cannot cancel the primary touch hold`, async ({ page }) => {
        const fixture = page.locator('[data-touch-tooltip-fixture]');
        const trigger = fixture.getByRole('button', { name: 'Save coastal plan', exact: true });
        await pointer(trigger, 'pointerdown'); await pointer(trigger, type, 8, 200);
        await expect(page.getByRole('tooltip')).toBeVisible();
        await expect(fixture.locator('[data-touch-changes]')).toHaveText('open');
        await pointer(trigger, 'pointercancel'); await expect(page.getByRole('tooltip')).toHaveCount(0);
        await expect(fixture.locator('[data-touch-saved]')).toHaveText('0 plans saved');
    });
}

test('secondary pointers cannot dismiss an open held preview, while its owner can cancel it', async ({ page }) => {
    const fixture = page.locator('[data-touch-tooltip-fixture]');
    const trigger = fixture.getByRole('button', { name: 'Save coastal plan', exact: true });
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible();
    for (const type of ['pointermove', 'pointercancel', 'pointerleave']) {
        await pointer(trigger, type, 8, 200); await expect(fixture.locator('[data-touch-open]')).toHaveText('Preview open');
        await expect(page.getByRole('tooltip')).toBeVisible();
    }
    await pointer(trigger, 'pointermove', 7, 200); await expect(page.getByRole('tooltip')).toHaveCount(0);
    await expect(fixture.locator('[data-touch-changes]')).toHaveText('open, close');
    await expect(fixture.locator('[data-touch-saved]')).toHaveText('0 plans saved');
});

test('an old release timeout cannot close an externally reopened preview', async ({ page }) => {
    const fixture = page.locator('[data-touch-tooltip-fixture]');
    const trigger = fixture.getByRole('button', { name: 'Save coastal plan', exact: true });
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible();
    await pointer(trigger, 'pointerup');
    await fixture.getByRole('button', { name: 'Close plan preview externally', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(fixture.locator('[data-touch-open]')).toHaveText('Preview closed');
    await fixture.getByRole('button', { name: 'Open plan preview externally', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(page.getByRole('tooltip')).toBeVisible();
    await page.waitForTimeout(850);
    await expect(fixture.locator('[data-touch-open]')).toHaveText('Preview open');
    await expect(fixture.locator('[data-touch-changes]')).toHaveText('open');
    await expect(page.getByRole('tooltip')).toBeVisible();
});

test('external closing during a hold suppresses its release activation without leaving a timer', async ({ page }) => {
    const fixture = page.locator('[data-touch-tooltip-fixture]');
    const trigger = fixture.getByRole('button', { name: 'Save coastal plan', exact: true });
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible();
    await fixture.getByRole('button', { name: 'Close plan preview externally', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await expect(fixture.locator('[data-touch-open]')).toHaveText('Preview closed');
    await pointer(trigger, 'pointerup'); await trigger.dispatchEvent('click', { button: 0, bubbles: true, detail: 1 });
    await expect(fixture.locator('[data-touch-saved]')).toHaveText('0 plans saved');
    await fixture.getByRole('button', { name: 'Open plan preview externally', exact: true }).evaluate(node => (node as HTMLButtonElement).click());
    await page.waitForTimeout(850); await expect(page.getByRole('tooltip')).toBeVisible();
    await expect(fixture.locator('[data-touch-changes]')).toHaveText('open');
});

test('missing touch release clicks cannot suppress later keyboard, assistive or pointer activation', async ({ page }) => {
    const fixture = page.locator('[data-touch-tooltip-fixture]');
    const trigger = fixture.getByRole('button', { name: 'Save coastal plan', exact: true });
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible();
    await pointer(trigger, 'pointerup'); // Some canceled/multi-touch gestures produce no click.
    await page.waitForTimeout(850); await expect(page.getByRole('tooltip')).toHaveCount(0);
    await trigger.focus(); await trigger.press('Enter'); await expect(fixture.locator('[data-touch-saved]')).toHaveText('1 plan saved');
    await trigger.dispatchEvent('click', { detail: 0, bubbles: true }); await expect(fixture.locator('[data-touch-saved]')).toHaveText('2 plans saved');
    const close = fixture.getByRole('button', { name: 'Close plan preview externally', exact: true });
    await close.evaluate(node => (node as HTMLButtonElement).click()); await expect(page.getByRole('tooltip')).toHaveCount(0);
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible(); await pointer(trigger, 'pointerup');
    await trigger.click(); await expect(fixture.locator('[data-touch-saved]')).toHaveText('3 plans saved');
    await close.evaluate(node => (node as HTMLButtonElement).click()); await expect(page.getByRole('tooltip')).toHaveCount(0);
    await pointer(trigger, 'pointerdown'); await expect(page.getByRole('tooltip')).toBeVisible(); await pointer(trigger, 'pointerup');
    await trigger.dispatchEvent('click', { button: 0, detail: 1, bubbles: true });
    await expect(fixture.locator('[data-touch-saved]')).toHaveText('3 plans saved');
});
