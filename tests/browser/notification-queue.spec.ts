import { expect, test } from '@playwright/test';
import { observeTransitions } from '../helpers/transition-samples';

test.beforeEach(async ({ page }) => { await page.goto('/control-layout.html?behavior'); });

for (const action of ['Update removal callback', 'Replace active notice']) {
    test(`queued delivery survives ${action.toLowerCase()}`, async ({ page }) => {
        const fixture = page.locator('[data-notification-queue-fixture]');
        await fixture.getByRole('button', { name: 'Queue three saved plans', exact: true }).click();
        await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Coastal walk');
        await fixture.getByRole('button', { name: action, exact: true }).click();
        await expect(page.locator('.faye-ui-toast-title')).toHaveText('Updated saved plan');
        await page.getByRole('button', { name: 'Dismiss notification', exact: true }).click();
        await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Garden picnic');
        await expect(page.locator('.faye-ui-toast-root')).toHaveCount(1);
        await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('1 waiting');
        await expect(fixture.locator('[data-queue-fixture-removals]')).toHaveText('Original removals 0 · Updated removals 1');
    });
}

test('clearing an updated queued notice permits a later batch to start', async ({ page }) => {
    const fixture = page.locator('[data-notification-queue-fixture]');
    const enqueue = fixture.getByRole('button', { name: 'Queue three saved plans', exact: true });
    await enqueue.click(); await fixture.getByRole('button', { name: 'Update removal callback', exact: true }).click();
    await fixture.getByRole('button', { name: 'Clear saved-plan notices', exact: true }).click();
    await expect(page.locator('.faye-ui-toast-root')).toHaveCount(0);
    await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('0 waiting');
    await enqueue.click();
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Coastal walk');
    await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('2 waiting');
});

test('an empty requested ID generates a usable ID and preserves consecutive delivery', async ({ page }) => {
    const fixture = page.locator('[data-notification-queue-fixture]');
    await fixture.getByRole('button', { name: 'Queue an unnamed plan', exact: true }).click();
    await expect(page.locator('.faye-ui-toast-root')).toHaveCount(1);
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved unnamed plan');
    await expect(fixture.locator('[data-queue-automatic-id]')).toHaveAttribute('data-queue-automatic-id', /.+/);
    await expect(fixture.locator('[data-queue-automatic-id]')).toHaveAttribute('data-queue-id-managed', 'true');
    await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('1 waiting');
    await page.getByRole('button', { name: 'Dismiss notification', exact: true }).click();
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Next saved plan');
});

test('message-only updates retain original callbacks without advancing twice', async ({ page }) => {
    const fixture = page.locator('[data-notification-queue-fixture]');
    await fixture.getByRole('button', { name: 'Queue three saved plans', exact: true }).click();
    await fixture.getByRole('button', { name: 'Update message only', exact: true }).click();
    await page.getByRole('button', { name: 'Dismiss notification', exact: true }).click();
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Garden picnic');
    await expect(fixture.locator('[data-queue-fixture-removals]')).toHaveText('Original removals 1 · Updated removals 0');
    await expect(page.locator('.faye-ui-toast-root')).toHaveCount(1);
    await page.getByRole('button', { name: 'Dismiss notification', exact: true }).click();
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Weekend café');
    await expect(fixture.locator('[data-queue-fixture-removals]')).toHaveText('Original removals 2 · Updated removals 0');
});

test('updated lifecycle callbacks do not admit the next notice before exit completes', async ({ page }) => {
    const fixture = page.locator('[data-notification-queue-fixture]');
    await fixture.getByRole('button', { name: 'Queue three saved plans', exact: true }).click();
    await fixture.getByRole('button', { name: 'Update removal callback', exact: true }).click();
    const toast = page.locator('.faye-ui-toast-root');
    await toast.evaluate(async node => { await Promise.allSettled(node.getAnimations().map(animation => animation.finished)); });
    // Keep the real exit in progress while checking that the queue stays closed.
    const read = await observeTransitions(page, {
        trigger: '.faye-ui-toast-root',
        attributes: ['data-ending-style'],
        property: 'opacity',
        holdAtMidpoint: true,
    });
    await page.getByRole('button', { name: 'Dismiss notification', exact: true }).click();
    await expect(toast).toHaveAttribute('data-ending-style', '');
    const exits = await read();
    expect(exits).toHaveLength(1);
    expect(exits[0]!.duration).toBeGreaterThan(0);
    const midpoint = exits[0]!.samples[1]!.opacity;
    expect(midpoint).toBeGreaterThan(0);
    expect(midpoint).toBeLessThan(1);
    expect(await toast.evaluate(node => node.getAnimations().some(animation =>
        animation instanceof CSSTransition && animation.transitionProperty === 'opacity' && animation.playState === 'paused'))).toBe(true);
    await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('2 waiting');
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Updated saved plan');
    await expect(fixture.locator('[data-queue-fixture-removals]')).toHaveText('Original removals 0 · Updated removals 0');
    await toast.evaluate(node => { for (const animation of node.getAnimations()) animation.play(); });
    await expect(page.locator('.faye-ui-toast-title')).toHaveText('Saved: Garden picnic');
    await expect(fixture.locator('[data-queue-fixture-count]')).toHaveText('1 waiting');
    await expect(page.locator('.faye-ui-toast-root')).toHaveCount(1);
});
