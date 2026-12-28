import { expect, test } from '@playwright/test';

test.beforeEach(async ({page}) => { await page.goto('/structural.html'); });

test('RTL geometry carries its own dependency without a reset', async ({page}) => {
    for (const direction of ['ltr','rtl']) {
        await page.getByLabel('Writing direction').selectOption(direction);
        const track=page.getByRole('switch'), thumb=track.locator('.faye-ui-switch-thumb');
        await expect(thumb).toHaveCSS('--faye-ui-direction-sign',direction==='rtl'?'-1':'1');
        const root=(await track.boundingBox())!, child=(await thumb.boundingBox())!;
        expect(child.x).toBeGreaterThanOrEqual(root.x);
        expect(child.x+child.width).toBeLessThanOrEqual(root.x+root.width);
        const rail=(await page.locator('.faye-ui-slider-track').boundingBox())!, handle=(await page.locator('.faye-ui-slider-thumb').boundingBox())!;
        expect(Math.abs(rail.x+rail.width/2-handle.x-handle.width/2)).toBeLessThan(1);
        await track.click(); await expect(track).toHaveAttribute('aria-checked','false');
        await track.click(); await expect(track).toHaveAttribute('aria-checked','true');
    }
});

test('retained closed parts leave neither paint nor layout space without a reset', async ({page}) => {
    const popup=page.locator('.faye-ui-dialog-popup:not(.faye-ui-drawer-popup)');
    await expect(popup).toHaveCSS('display','none');
    await page.getByRole('button',{name:'Retained dialog',exact:true}).click();
    await expect(popup).toBeVisible(); await page.keyboard.press('Escape');
    await expect(popup).toHaveCSS('display','none');
    const collapse=page.locator('.faye-ui-presence');
    await page.getByRole('button',{name:'Toggle retained collapse',exact:true}).click();
    await expect(collapse).toHaveAttribute('hidden','');
    await expect(collapse).toHaveCSS('display','none');
    const size=await collapse.evaluate(n=>n.getBoundingClientRect().toJSON());
    expect(size.width).toBe(0); expect(size.height).toBe(0);
    const toggle=(await page.getByRole('button',{name:'Toggle retained collapse',exact:true}).boundingBox())!, sibling=(await page.locator('[data-collapse-sibling]').boundingBox())!;
    expect(sibling.y-toggle.y-toggle.height).toBeCloseTo(12,1);
    await page.getByRole('button',{name:'Toggle retained collapse',exact:true}).click();
    await expect(collapse).toBeVisible();
});

test('public floating artwork and separators have real visible geometry', async ({page}) => {
    await page.getByRole('button',{name:'Navigation arrow',exact:true}).click();
    await expect(page.getByRole('link',{name:'Visible destination'})).toBeVisible();
    const arrow=page.locator('.faye-ui-navigation-menu-arrow');
    await expect(arrow).toHaveCSS('width','12px'); await expect(arrow).toHaveCSS('height','6px');
    const artwork=await arrow.evaluate(n=>({content:getComputedStyle(n,'::before').content,background:getComputedStyle(n,'::before').backgroundColor}));
    expect(artwork.content).toBe('""'); expect(artwork.background).not.toBe('rgba(0, 0, 0, 0)');
    await page.keyboard.press('Escape');
    await page.getByRole('combobox',{name:'Separated suggestions',exact:true}).fill('A');
    const separator=page.locator('.faye-ui-autocomplete-separator');
    await expect(separator).toHaveCSS('height','1px');
    expect(await separator.evaluate(n=>getComputedStyle(n).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
});

for(const direction of ['ltr','rtl']) test(`Drawer viewport owns edge placement in ${direction}`,async({page})=>{
    await page.setViewportSize({width:390,height:844}); await page.getByLabel('Writing direction').selectOption(direction);
    for(const edge of ['start','end','top','bottom']) {
        await page.getByRole('button',{name:`Viewport ${edge}`,exact:true}).click();
        const drawer=page.getByRole('dialog',{name:`${edge} viewport`,exact:true}); await expect(drawer).toBeVisible();
        await expect(drawer).toHaveCSS('transform','none');
        const rect=(await drawer.boundingBox())!;
        if(edge==='start'||edge==='end') {
            expect(rect.y).toBeCloseTo(0,1); expect(rect.height).toBeCloseTo(844,1);
            const left=edge===(direction==='ltr'?'start':'end');expect(left?rect.x:rect.x+rect.width).toBeCloseTo(left?0:390,1);
        } else { expect(rect.x).toBeCloseTo(0,1); expect(rect.width).toBeCloseTo(390,1); expect(edge==='top'?rect.y:rect.y+rect.height).toBeCloseTo(edge==='top'?0:844,1); }
        await page.getByRole('textbox',{name:'Drawer draft',exact:true}).fill('Reviewed');
        await page.getByRole('button',{name:'Close viewport drawer',exact:true}).click(); await expect(drawer).toBeHidden();
    }
});
