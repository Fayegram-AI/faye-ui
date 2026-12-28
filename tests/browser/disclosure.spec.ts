import { expect, test } from '@playwright/test';

test('a collapsed accordion uses only the title row and its border', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/control-layout.html?disclosure');
    const trigger = page.getByRole('button', { name: 'Plan', exact: true });
    const next = page.getByRole('button', { name: 'Details', exact: true });
    const gap = () => trigger.evaluate((button: HTMLElement) => {
        const item = button.closest('.faye-ui-accordion-item') as HTMLElement;
        return item.clientHeight - button.offsetHeight;
    });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(await gap()).toBe(0);
    const start = (await next.boundingBox())!.y;
    await trigger.press('Enter');
    await expect(page.getByText('Plan content')).toBeVisible();
    await expect.poll(gap).toBeGreaterThan(0);
    await trigger.press('Space');
    await expect(page.getByText('Plan content')).toBeHidden();
    await expect.poll(gap).toBe(0);
    expect((await next.boundingBox())!.y).toBe(start);
});
