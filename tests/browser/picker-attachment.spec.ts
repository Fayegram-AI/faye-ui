import { expect, test, type Page } from '@playwright/test';

type Picker='autocomplete'|'combobox'|'select';
async function openPicker(page:Page,kind:Picker,query='') {
    await page.goto(`/structural.html?picker=${kind}${query}`);
    const control=page.getByRole('combobox',{name:'Fruit'});
    if(kind==='select') await control.click();else await control.fill('A');
    await expect(page.getByTestId('picker-popup')).toBeVisible();
    return control;
}

async function boundaries(page:Page) {
    await expect(page.getByTestId('picker-popup')).toBeVisible();
    await expect(page.getByTestId('picker-popup')).toHaveCSS('transform','none');
    return page.evaluate(()=>{
        const anchor=document.querySelector('[data-testid=picker-anchor]')!.getBoundingClientRect();
        const popup=document.querySelector('[data-testid=picker-popup]')!.getBoundingClientRect();
        const arrow=document.querySelector('[data-testid=picker-arrow]')?.getBoundingClientRect();
        const positioner=document.querySelector('[data-testid=picker-positioner]') as HTMLElement;
        const rtl=getComputedStyle(positioner).direction==='rtl';
        const logical=positioner.dataset.side;
        const side=logical==='inline-start'?(rtl?'right':'left'):logical==='inline-end'?(rtl?'left':'right'):logical;
        const gap=(box:DOMRect)=>side==='top'?anchor.top-box.bottom:side==='left'?anchor.left-box.right:side==='right'?box.left-anchor.right:box.top-anchor.bottom;
        return {side,surfaceGap:gap(popup),visibleGap:gap(arrow??popup),tolerance:0.5/devicePixelRatio+0.02};
    });
}

async function expectGap(page:Page,expected:number,arrow=false,scale=1) {
    if(arrow) {
        const artwork=page.getByTestId('picker-arrow');
        await expect(artwork).toBeVisible();
        // A nonempty box can still be clipped by a scrolling ancestor. Probe the
        // protruding artwork with hit testing, restoring its noninteractive style.
        await expect.poll(()=>artwork.evaluate(node=>{
            const a=node.getBoundingClientRect();
            const previous=node.style.pointerEvents;
            node.style.pointerEvents='auto';
            const hit=node.ownerDocument.elementFromPoint(a.x+a.width/2,a.y+a.height/2);
            node.style.pointerEvents=previous;
            return hit===node||!!hit&&node.contains(hit);
        })).toBe(true);
    }
    await expect.poll(async()=>{
        const geometry=await boundaries(page);
        return Math.abs((arrow?geometry.visibleGap:geometry.surfaceGap)-expected)-geometry.tolerance*scale;
    }).toBeLessThanOrEqual(0);
}

for (const kind of ['autocomplete','combobox','select'] as const) test(`${kind} defaults to the attached control boundary`,async({page})=>{
    await page.goto('/structural.html');
    const control=page.getByRole('combobox',{name:`Attached ${kind}`,exact:true});
    if(kind==='select') await control.click(); else await control.fill('A');
    const popup=page.locator(`.faye-ui-${kind}-popup`);
    await expect(popup).toBeVisible();
    await expect(popup).toHaveCSS('transform','none');
    const anchor=kind==='combobox'?page.locator('.faye-ui-combobox-input-group'):control;
    const a=(await anchor.boundingBox())!,p=(await popup.boundingBox())!;
    const tolerance=await page.evaluate(()=>0.5/devicePixelRatio+0.02);
    expect(Math.abs(p.y-a.y-a.height)).toBeLessThanOrEqual(tolerance);
    await control.press('ArrowDown');await control.press('Enter');
    await expect(popup).toBeHidden();
});

for(const kind of ['autocomplete','combobox','select'] as const) {
for(const attachment of ['attached','detached']) for(const arrow of [false,true]) test(`${kind} ${attachment} ${arrow?'arrow':'surface'} uses automatic spacing`,async({page})=>{
    await openPicker(page,kind,`&attachment=${attachment}${arrow?'&arrow':''}`);
    await expectGap(page,attachment==='detached'?6:0,arrow);
});

test(`${kind} explicit offsets override attachment and automatic arrow clearance`,async({page})=>{
    for(const offset of ['0','-3','13','callback']) {
        await openPicker(page,kind,`&attachment=detached&arrow&offset=${offset}`);
        await expectGap(page,offset==='callback'?11:Number(offset));
    }
});

test(`${kind} scaled portal containers retain local arrow clearance`,async({page})=>{
    await page.setViewportSize({width:1400,height:1100});
    for(const positionMethod of ['fixed','absolute']) for(const scale of [.75,1.5]) for(const side of ['bottom','right']) {
        await openPicker(page,kind,`&arrow&portalScale=${scale}&positionMethod=${positionMethod}&side=${side}`);
        await expectGap(page,0,true,scale);
        await page.keyboard.press('F3');
        await expectGap(page,6*scale,true,scale);
        await page.getByRole('option',{name:'Apricot',exact:true}).click();
        await expect(page.getByTestId('picker-popup')).toBeHidden();
    }
});

test(`${kind} nonuniform scale changes preserve automatic clearance and explicit offsets`,async({page})=>{
    await page.setViewportSize({width:1400,height:1100});
    for(const side of ['bottom','right']) {
        await openPicker(page,kind,`&arrow&portalScale=1.5&portalScaleX=.75&side=${side}`);
        await expectGap(page,0,true,side==='bottom'?1.5:.75);
        await page.keyboard.press('F3');
        await expectGap(page,6*(side==='bottom'?1.5:.75),true,side==='bottom'?1.5:.75);
        await page.locator('main').evaluate(node=>node.style.transform='scale(1.25,.8)');
        await expectGap(page,6*(side==='bottom'?.8:1.25),true,side==='bottom'?.8:1.25);
        await openPicker(page,kind,`&arrow&portalScale=1.5&portalScaleX=.75&side=${side}&offset=13`);
        await expectGap(page,13*(side==='bottom'?1.5:.75),false,side==='bottom'?1.5:.75);
    }
});

test(`${kind} explicit absolute positioning supports a transformed document body`,async({page})=>{
    await page.setViewportSize({width:1400,height:1100});
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for(const scale of [.75,1.5]) {
        await page.goto(`/structural.html?picker=${kind}&arrow&positionMethod=absolute`);
        await page.evaluate(scale=>{document.body.style.transform=`scale(${scale})`;document.body.style.transformOrigin='top left';},scale);
        const control=page.getByRole('combobox',{name:'Fruit'});
        const anchor = (await control.boundingBox())!;
        const scroll = () => page.evaluate(() => [scrollX, scrollY]);
        const before = await scroll();
        // Select opens on press. Revealing its current option must not move the
        // trigger away from the pointer before the corresponding release.
        if (kind === 'select') {
            await control.hover();
            await page.mouse.down();
        } else await control.fill('A');
        await expectGap(page,0,true,scale);
        expect(await scroll()).toEqual(before);
        expect((await page.getByTestId('picker-positioner').boundingBox())!.width).toBeCloseTo(anchor.width, 1);
        if (kind === 'select') await page.mouse.up();
        await expect(control).toHaveAttribute('aria-expanded', 'true');
        await page.getByRole('option',{name:'Apricot',exact:true}).click();
        await expect(page.getByTestId('picker-popup')).toBeHidden();
        if (kind === 'select') await expect(control).toHaveText('Apricot');
        else await expect(control).toHaveValue('Apricot');
        expect(await scroll()).toEqual(before);
        expect(errors).toEqual([]);
    }
});

test(`${kind} live arrow, size and attachment changes retain value and focus`,async({page})=>{
    const input=await openPicker(page,kind,'&group');
    if(kind!=='select') await input.fill('Ap');
    await expectGap(page,0);
    const focused=await page.evaluateHandle(()=>document.activeElement);
    await page.keyboard.press('F2');await expectGap(page,0,true);
    const smallGap=(await boundaries(page)).surfaceGap;
    await page.keyboard.press('F4');await expectGap(page,0,true);
    await expect(page.getByTestId('picker-arrow')).toHaveCSS('height','12px');
    expect((await boundaries(page)).surfaceGap-smallGap).toBeCloseTo(6,1);
    await page.keyboard.press('F3');await expectGap(page,6,true);
    await page.keyboard.press('F2');await expectGap(page,6);
    await page.keyboard.press('F3');await expectGap(page,0);
    if(kind==='select') await expect(input).toHaveText('Apple');else await expect(input).toHaveValue('Ap');
    expect(await focused.evaluate(node=>node===document.activeElement)).toBe(true);
    await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
    await expect(page.getByTestId('picker-popup')).toBeHidden();
    if(kind==='select') await expect(input).toHaveText('Apricot');else await expect(input).toHaveValue('Apple');
});

test(`${kind} profile defaults, provider offsets and instance auto have defined precedence`,async({page})=>{
    await openPicker(page,kind,'&profile');await expectGap(page,6);
    await openPicker(page,kind,'&profile&providerOffset=9');await expectGap(page,9);
    await openPicker(page,kind,'&profile&providerOffset=9&offset=auto');await expectGap(page,6);
    await openPicker(page,kind,'&providerOffset=9&offset=auto');await expectGap(page,0);
});

test(`${kind} arrows clear every physical and logical side in both directions`,async({page})=>{
    for(const direction of ['ltr','rtl']) for(const side of ['top','bottom','left','right','inline-start','inline-end']) {
        await openPicker(page,kind,`&arrow&side=${side}&direction=${direction}`);
        await expectGap(page,0,true);
        expect((await boundaries(page)).surfaceGap).toBeGreaterThan(0);
        const arrow=page.getByTestId('picker-arrow');
        expect(await arrow.evaluate(node=>getComputedStyle(node,'::before').content)).toBe('""');
    }
});

test(`${kind} popup reopens and automatic clearance follows collision flipping`,async({page})=>{
    await page.setViewportSize({width:390,height:640});
    const control=await openPicker(page,kind,'&arrow&flip&keepMounted&direction=rtl');
    await expectGap(page,0,true);
    expect((await boundaries(page)).side).toBe('top');
    await page.keyboard.press('Escape');await expect(page.getByTestId('picker-popup')).toBeHidden();
    if(kind==='select')await control.click();else await control.press('ArrowDown');
    await expectGap(page,0,true);
});

test(`${kind} narrow compact dark composition preserves attachment and pointer selection`,async({page},info)=>{
    await page.setViewportSize({width:375,height:720});
    await openPicker(page,kind,'&group&scheme=dark&density=compact&direction=rtl&arrow&attachment=detached');
    await expectGap(page,6,true);
    await page.screenshot({path:info.outputPath(`${kind}-dark-compact-rtl.png`),animations:'disabled'});
    await page.getByRole('option',{name:'Apricot',exact:true}).click();
    await expect(page.getByTestId('picker-popup')).toBeHidden();
    const control=page.getByRole('combobox',{name:'Fruit'});
    if(kind==='select')await expect(control).toHaveText('Apricot');else await expect(control).toHaveValue('Apricot');
});

test(`${kind} first visible arrow frames already have automatic clearance`,async({page})=>{
    await page.goto(`/structural.html?picker=${kind}&arrow`);
    await page.evaluate(()=>{
        const samples:number[]=[];
        Object.assign(window,{pickerOpeningSamples:samples});
        let frames=0;
        const read=()=>{
            const anchor=document.querySelector('[data-testid=picker-anchor]');
            const popup=document.querySelector('[data-testid=picker-popup]');
            const positioner=document.querySelector('[data-testid=picker-positioner]');
            const arrow=document.querySelector('[data-testid=picker-arrow]');
            if(anchor&&popup&&positioner&&arrow&&arrow.getClientRects().length&&Number(getComputedStyle(positioner).opacity)>0&&Number(getComputedStyle(popup).opacity)>0) samples.push(arrow.getBoundingClientRect().top-anchor.getBoundingClientRect().bottom);
            if(++frames<90)requestAnimationFrame(read);
        };
        requestAnimationFrame(read);
    });
    const control=page.getByRole('combobox',{name:'Fruit'});
    if(kind==='select')await control.click();else await control.fill('A');
    const samples=()=>page.evaluate(()=>(window as typeof window & {pickerOpeningSamples:number[]}).pickerOpeningSamples);
    await expect.poll(async()=>(await samples()).length).toBeGreaterThanOrEqual(4);
    const tolerance=await page.evaluate(()=>0.5/devicePixelRatio+0.02);
    for(const gap of await samples())expect(Math.abs(gap)).toBeLessThanOrEqual(tolerance);
});

test(`${kind} coarse-pointer selection preserves attached geometry and hit targets`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:390,height:844}});
    try{
        const page=await context.newPage();
        await openPicker(page,kind,'&group&arrow');await expectGap(page,0,true);
        expect((await page.getByTestId('picker-anchor').boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const item=page.getByRole('option',{name:'Apricot',exact:true});
        expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await item.tap();await expect(page.getByTestId('picker-popup')).toBeHidden();
    }finally{await context.close();}
});
}

test('Select selected-item alignment retains its arrow suppression',async({page})=>{
    for (const method of ['fixed', 'absolute']) {
        const control = await openPicker(page, 'select', `&alignItem&arrow&positionMethod=${method}`);
        const positioner = page.getByTestId('picker-positioner');
        await expect(positioner).toHaveAttribute('data-side', 'none');
        await expect(positioner).toHaveCSS('position', 'fixed');
        await expect(page.getByTestId('picker-arrow')).toHaveCount(0);
        await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
        await expect(control).toHaveText('Apricot');
    }
});

test('Select list owns bounded scrolling without clipping its popup arrow',async({page})=>{
    const control=await openPicker(page,'select','&arrow&longList');
    await expectGap(page,0,true);
    const list=page.locator('.faye-ui-select-list');
    expect(await list.evaluate(node=>node.scrollHeight-node.clientHeight)).toBeGreaterThan(0);
    await list.hover();await page.mouse.wheel(0,180);
    await expect.poll(()=>list.evaluate(node=>node.scrollTop)).toBeGreaterThan(0);
    expect(await page.getByTestId('picker-popup').evaluate(node=>node.scrollTop)).toBe(0);
    await expectGap(page,0,true);
    await page.keyboard.press('End');await page.keyboard.press('Enter');
    await expect(control).toHaveText('Fruit 30');
    await expect(page.getByTestId('picker-popup')).toBeHidden();
});

test('touch selection commits once and toggles multiple values once',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:390,height:844}});
    try{
        const page=await context.newPage();
        for(const kind of ['autocomplete','combobox'] as const){
            await openPicker(page,kind,'&group&arrow');
            const before=JSON.parse((await page.getByTestId('picker-changes').textContent())!);
            await page.getByRole('option',{name:'Apricot',exact:true}).tap();
            await expect(page.getByTestId('picker-popup')).toBeHidden();
            await expect(page.getByTestId('picker-changes')).toHaveText(JSON.stringify([...before,'Apricot']));
        }
        await openPicker(page,'combobox','&group&multiple&arrow');
        const apricot=page.getByRole('option',{name:'Apricot',exact:true});
        await apricot.tap();await expect(page.getByTestId('picker-popup')).toBeHidden();
        await expect(page.getByTestId('picker-changes')).toHaveText('[["Apricot"]]');
        await page.getByRole('button',{name:'Show fruit'}).tap();
        await expect(apricot).toHaveAttribute('aria-selected','true');
        await apricot.tap();await expect(apricot).toHaveAttribute('aria-selected','false');
        await expect(page.getByTestId('picker-popup')).toBeVisible();
        await expect(page.getByTestId('picker-changes')).toHaveText('[["Apricot"],[]]');
    }finally{await context.close();}
});

test('unrelated pointers cannot restore touch mouseup selection',async({page})=>{
    for(const interruption of ['secondary-down','secondary-cancel']) {
        await page.goto('/structural.html?picker=combobox&multiple&group');
        await page.getByRole('button',{name:'Show fruit'}).click();
        await page.getByRole('combobox',{name:'Fruit'}).press('ArrowDown');
        const item=page.getByRole('option',{name:'Apple',exact:true});
        await expect(item).toHaveAttribute('data-highlighted','');
        await item.dispatchEvent('pointerdown',{pointerId:11,pointerType:'touch',isPrimary:true,button:0});
        await item.dispatchEvent(interruption==='secondary-down'?'pointerdown':'pointercancel',{pointerId:12,pointerType:'touch',isPrimary:false,button:0});
        await item.dispatchEvent('pointerup',{pointerId:11,pointerType:'touch',isPrimary:true,button:0});
        await item.dispatchEvent('mousedown',{button:0});
        await item.dispatchEvent('mouseup',{button:0});
        await item.dispatchEvent('click',{button:0,detail:1});
        await expect(page.getByTestId('picker-changes')).toHaveText('[["Apple"]]');
        await expect(item).toHaveAttribute('aria-selected','true');
        // A following real mouse click must still toggle once.
        await item.click();
        await expect(page.getByTestId('picker-changes')).toHaveText('[["Apple"],[]]');
    }
});

test('virtual activation cannot consume an outstanding touch click',async({page})=>{
    await page.goto('/structural.html?picker=combobox&multiple&group');
    await page.getByRole('button',{name:'Show fruit'}).click();
    await page.getByRole('combobox',{name:'Fruit'}).press('ArrowDown');
    const item=page.getByRole('option',{name:'Apple',exact:true});
    await expect(item).toHaveAttribute('data-highlighted','');
    await item.dispatchEvent('pointerdown',{pointerId:21,pointerType:'touch',isPrimary:true,button:0});
    await item.dispatchEvent('click',{button:0,detail:0});
    await expect(page.getByTestId('picker-changes')).toHaveText('[["Apple"]]');
    await item.dispatchEvent('pointerup',{pointerId:21,pointerType:'touch',isPrimary:true,button:0});
    await item.dispatchEvent('mousedown',{button:0});
    await item.dispatchEvent('mouseup',{button:0});
    await item.dispatchEvent('click',{button:0,detail:1});
    await expect(page.getByTestId('picker-changes')).toHaveText('[["Apple"],[]]');
    await expect(item).toHaveAttribute('aria-selected','false');
});

test('a touch without a compatibility click cannot block a later mouse drag selection',async({page})=>{
    await page.goto('/structural.html?picker=combobox&multiple&group');
    await page.getByRole('button',{name:'Show fruit'}).click();
    const control=page.getByRole('combobox',{name:'Fruit'});
    await control.press('ArrowDown');
    const item=page.getByRole('option',{name:'Apple',exact:true});
    await item.dispatchEvent('pointerdown',{pointerId:31,pointerType:'touch',isPrimary:true,button:0});
    await item.dispatchEvent('pointerup',{pointerId:31,pointerType:'touch',isPrimary:true,button:0});
    await expect(page.getByTestId('picker-changes')).toHaveText('[]');
    // Firefox keeps a drag originating in a native input captured by that input.
    // Begin outside the option in popup padding so every engine delivers its release.
    const popup=page.getByTestId('picker-popup');
    await expect(popup).toHaveCSS('transform','none');
    const from=(await popup.boundingBox())!,to=(await item.boundingBox())!;
    await page.mouse.move(from.x+from.width/2,from.y+2);
    await page.mouse.down();
    await page.mouse.move(to.x+to.width/2,to.y+to.height/2);
    await expect(item).toHaveAttribute('data-highlighted','');
    await page.mouse.up();
    await expect(page.getByTestId('picker-changes')).toHaveText('[["Apple"]]');
});

test('touch selection respects disabled and read-only picker state',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,hasTouch:true,viewport:{width:390,height:844}});
    try{
        const page=await context.newPage();
        for(const kind of ['autocomplete','combobox'])for(const state of ['disabledItem','readOnly']){
            await page.goto(`/structural.html?picker=${kind}&group&${state}`);
            await page.getByRole('button',{name:'Show fruit'}).tap();
            const item=page.getByRole('option',{name:'Apricot',exact:true});await expect(item).toBeVisible();
            // Native touch coordinates also reach disabled items; their own handler must refuse selection.
            const box=(await item.boundingBox())!;await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
            await expect(page.getByRole('combobox',{name:'Fruit'})).toHaveValue('');
            await expect(page.getByTestId('picker-changes')).toHaveText('[]');
        }
    }finally{await context.close();}
});
