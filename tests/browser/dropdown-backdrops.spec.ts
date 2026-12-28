import { expect, test, type Page } from '@playwright/test';

const kinds = ['Search', 'Suggest', 'Pick', 'Actions', 'Context'] as const;
async function show(page: Page, name: typeof kinds[number]) {
    const field = page.getByLabel(name, { exact: true });
    if (name === 'Context') await page.getByText('Context', { exact: true }).click({ button: 'right' });
    else if (name === 'Actions') await page.getByRole('button', { name }).click();
    else if (name === 'Pick') await field.click();
    else await field.press('ArrowDown');
    const layer = page.locator('[data-testid=visual]:visible');
    await expect(layer).toHaveClass(/is-open/);
    await expect(layer).toHaveAttribute('data-forwarded', 'true');
    await expect(layer).toHaveCSS('pointer-events', 'none');
    await expect(page.locator('[data-faye-ui-part=popup]:visible').last()).toBeVisible();
    return layer;
}

for (const modal of [false, true]) {
    test(`the menu bar owns keyboard navigation and outside interaction (modal=${modal})`, async ({ page }) => {
        await page.goto('/structural.html?backdrops&bar' + (modal ? '&modal' : ''));
        const file = page.getByRole('menuitem', { name: 'File' });
        const edit = page.getByRole('menuitem', { name: 'Edit' });
        await file.press('ArrowRight');
        await expect(edit).toBeFocused();
        await edit.press('ArrowDown');
        await expect(page.getByRole('menuitem', { name: 'Undo' })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(edit).toBeFocused();
        await file.click();
        await expect(page.getByRole('menuitem', { name: 'Open' })).toBeVisible();
        const outside = (await page.getByText('Outside', { exact: true }).boundingBox())!;
        await page.mouse.click(outside.x + 20, outside.y + 10);
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByTestId('count')).toHaveText(modal ? '0' : '1');
    });

    test(`visual dropdown coverage keeps root modality and input access (modal=${modal})`, async ({ page }) => {
        await page.goto('/structural.html?backdrops' + (modal ? '&modal' : ''));
        let count = 0;
        for (const kind of kinds) {
            if (modal && kind === 'Context') continue; // ContextMenu has no modal prop.
            const layer = await show(page, kind);
            const viewport = page.viewportSize()!;
            expect(await layer.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
            if (kind === 'Search' || kind === 'Suggest') {
                const field = page.getByLabel(kind, { exact: true });
                expect(await field.evaluate(node => {
                    const rect = node.getBoundingClientRect();
                    return document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === node;
                })).toBe(true);
                await field.pressSequentially('B');
                await expect(page.getByRole('option', { name: 'Berlin' })).toBeVisible();
            }
            const outside = await page.getByText('Outside', { exact: true }).boundingBox();
            await page.mouse.click(outside!.x + 20, outside!.y + 10);
            await expect(layer).toHaveCount(0);
            if (!modal && kind !== 'Context') count++;
            await expect(page.getByTestId('count')).toHaveText(String(count));
        }
    });
}

test('custom coverage keeps caller geometry and a transformed portal container', async ({ page }) => {
    await page.goto('/structural.html?backdrops&custom');
    for (const kind of kinds) {
        const layer = await show(page, kind);
        const panel = (await page.getByTestId('panel').boundingBox())!;
        if (kind === 'Actions' || kind === 'Context') {
            // A context menu owns a viewport point even when ordinary menus
            // in the same provider use the container's coordinates.
            await expect(page.locator('.faye-ui-menu-positioner:visible')).toHaveCSS('position', kind === 'Context' ? 'fixed' : 'absolute');
        }
        await expect(layer).toHaveCSS('position', 'absolute');
        await expect(layer).toHaveCSS('background-color', 'rgb(102, 51, 153)');
        expect(await layer.boundingBox()).toEqual({ x: panel.x + 12, y: panel.y + 12, width: panel.width - 24, height: panel.height - 24 });
        await page.keyboard.press('Escape');
        await expect(layer).toHaveCount(0);
    }
});

test('a nested backdrop sits between its dialog and the dropdown and preserves entry focus', async ({ page }) => {
    await page.goto('/structural.html?backdrops&nested');
    const layer = await show(page, 'Search');
    const z = await layer.evaluate(node => Number(getComputedStyle(node).zIndex));
    expect(z).toBeGreaterThan(await page.getByRole('dialog').evaluate(node => Number(getComputedStyle(node).zIndex)));
    expect(z).toBeLessThan(await page.locator('.faye-ui-combobox-positioner').evaluate(node => Number(getComputedStyle(node).zIndex)));
    await page.getByRole('option', { name: 'Berlin' }).click();
    await expect(page.getByLabel('Search')).toHaveValue('Berlin');
    await expect(page.getByLabel('Search')).toBeFocused();
    await expect(layer).toHaveCount(0);
});
