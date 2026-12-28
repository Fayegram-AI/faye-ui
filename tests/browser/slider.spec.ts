import { expect, test } from '@playwright/test';

test('vertical values, endpoint thumbs and aligned marks fit every size in both directions', async ({ page }) => {
    await page.goto('/control-layout.html?sliders');
    for (const scheme of ['light', 'dark']) {
        await page.getByLabel('Fixture scheme', { exact: true }).selectOption(scheme);
        for (const direction of ['ltr', 'rtl']) {
            await page.getByLabel('Fixture direction', { exact: true }).selectOption(direction);
            for (const size of ['sm', 'md', 'lg']) {
                const example = page.locator(`[data-vertical-example=${size}]`), input = example.getByRole('slider');
                for (const key of ['Home', 'End']) {
                    await input.focus(); await input.press(key); await expect(input).toHaveValue(key === 'Home' ? '0' : '100');
                    const layout = await example.evaluate(n => {
                        const root=n.querySelector('.faye-ui-slider-root')!, track=n.querySelector('.faye-ui-slider-track')!, r=root.getBoundingClientRect(), t=track.getBoundingClientRect(), value=n.querySelector('.faye-ui-slider-value')!.getBoundingClientRect();
                        return {height:r.height, bottom:r.bottom, following:n.querySelector('[data-following]')!.getBoundingClientRect().top, valueBottom:value.bottom, boxes:[...root.querySelectorAll('.faye-ui-slider-thumb,.faye-ui-slider-mark-label')].map(n=>n.getBoundingClientRect().toJSON()), dotOffsets:[...root.querySelectorAll('.faye-ui-slider-mark-dot')].map(n=>{const d=n.getBoundingClientRect();return Math.abs(d.x+d.width/2-t.x-t.width/2)})};
                    });
                    expect(layout.height).toBeCloseTo(160,3); expect(layout.following).toBeGreaterThan(layout.bottom);
                    expect(layout.boxes.every(r=>r.top>=layout.valueBottom&&r.bottom<=layout.bottom+.5)).toBe(true);
                    expect(layout.dotOffsets.every(offset=>offset<.5)).toBe(true);
                }
            }
        }
    }
    await page.getByRole('button', { name:'Toggle taller sliders',exact:true }).click();
    for(const root of await page.locator('[data-vertical-example] .faye-ui-slider-root').all()) expect((await root.boundingBox())!.height).toBeCloseTo(240,3);
});

test('one inset keyboard focus cue follows the active range thumb without moving geometry', async ({ page }) => {
    await page.goto('/control-layout.html?sliders');
    const minimum=page.getByRole('slider',{name:'Fixture minimum',exact:true}),maximum=page.getByRole('slider',{name:'Fixture maximum',exact:true});
    for(const input of [minimum,maximum]){
        await input.focus();await input.press('ArrowRight');const thumb=input.locator('..'),bounds=await thumb.boundingBox();
        await expect(thumb).toHaveCSS('outline-style','dashed');await expect(thumb).toHaveCSS('outline-width','1px');await expect(thumb).toHaveCSS('outline-offset','-2px');await expect(input).toHaveCSS('outline-style','none');
        expect(bounds!.width).toBe(16);expect(bounds!.height).toBe(16);
        const other=input===minimum?maximum:minimum;await expect(other.locator('..')).toHaveCSS('outline-style','none');
    }
    await expect(maximum).toHaveValue('71');await expect(minimum).toHaveValue('21');
});

test('slider hover stays neutral and drag feedback respects both reduced motion policies', async ({ page }) => {
    await page.goto('/control-layout.html?sliders');
    const input=page.getByRole('slider',{name:'Volume',exact:true}),thumb=input.locator('..');await thumb.scrollIntoViewIfNeeded();await page.mouse.move(0,0);
    await thumb.hover();await expect(thumb).toHaveCSS('box-shadow','none');
    const box=(await thumb.boundingBox())!;await page.mouse.down();await page.mouse.move(box.x+box.width/2+30,box.y+box.height/2,{steps:5});await expect(thumb).toHaveAttribute('data-dragging','');await expect.poll(()=>thumb.evaluate(n=>getComputedStyle(n).boxShadow)).toContain('6px');
    expect(Number(await input.inputValue())).toBeGreaterThan(40);expect((await thumb.boundingBox())!.width).toBe(16);await page.mouse.up();await page.mouse.move(0,0);await expect(thumb).toHaveCSS('box-shadow','none');
    await page.getByRole('button',{name:'Reduce slider motion',exact:true}).click();await expect(thumb).toHaveCSS('transition-duration','0s, 0s');
    await page.getByRole('button',{name:'Reduce slider motion',exact:true}).click();await page.emulateMedia({reducedMotion:'reduce'});await expect(thumb).toHaveCSS('transition-duration','0s, 0s');
    const disabled=page.getByRole('slider',{name:'Unavailable volume',exact:true});await disabled.locator('..').hover();await expect(disabled).toBeDisabled();await expect(disabled.locator('..')).toHaveCSS('box-shadow','none');await expect(disabled).toHaveValue('40');
});

test('coarse-pointer controls provide a 44px cross-axis hit area and react at its edge', async ({ browser, page }) => {
    await page.goto('/control-layout.html?sliders');const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),touch=await context.newPage();
    try{
        await touch.goto(page.url());
        const input=touch.getByRole('slider',{name:'Volume',exact:true}),control=input.locator('xpath=ancestor::*[contains(@class,"faye-ui-slider-control")]');await control.scrollIntoViewIfNeeded();const h=(await control.boundingBox())!;expect(h.height).toBeGreaterThanOrEqual(44);
        await touch.touchscreen.tap(h.x+h.width*.8,h.y+2);await expect.poll(async()=>Number(await input.inputValue())).toBeGreaterThan(70);
        for(const direction of ['ltr','rtl']){
            await touch.getByLabel('Fixture direction',{exact:true}).selectOption(direction);
            for(const size of ['sm','md','lg']){
                const slider=touch.getByRole('slider',{name:`Vertical ${size} level`,exact:true}),track=slider.locator('xpath=ancestor::*[contains(@class,"faye-ui-slider-control")]');await track.scrollIntoViewIfNeeded();const v=(await track.boundingBox())!;expect(v.width).toBeGreaterThanOrEqual(44);
                await touch.touchscreen.tap(v.x+2,v.y+v.height*.2);await expect.poll(async()=>Number(await slider.inputValue())).toBeGreaterThan(70);
            }
        }
        expect(await touch.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    }finally{await context.close()}
});
