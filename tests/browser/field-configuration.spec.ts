import {expect,test} from '@playwright/test';
const scenarios=[{mode:'settings',variant:'filled',width:1000,scheme:'light',direction:'ltr'},{mode:'settings',variant:'plain',width:390,scheme:'dark',direction:'rtl'},{mode:'profile',variant:'filled',width:390,scheme:'light',direction:'ltr'},{mode:'profile',variant:'plain',width:1000,scheme:'dark',direction:'rtl'}] as const;
for(const scenario of scenarios)test(`composed fields inherit ${scenario.mode} ${scenario.variant} at ${scenario.width}px ${scenario.direction}`,async({page})=>{
    await page.setViewportSize({width:scenario.width,height:1100});await page.goto(`/control-layout.html?composition&case=${scenario.mode}&variant=${scenario.variant}`);
    await page.getByLabel('Fixture scheme',{exact:true}).selectOption(scenario.scheme);await page.getByLabel('Fixture direction',{exact:true}).selectOption(scenario.direction);
    const name=page.getByRole('textbox',{name:'Your name',exact:true}),budget=page.getByRole('textbox',{name:'Budget',exact:true}),guests=page.getByRole('textbox',{name:'Guests',exact:true}),notes=page.getByRole('textbox',{name:'Notes',exact:true});
    for(const [control,hint]of [[name,'How should we greet you?'],[budget,'Your preferred daily budget.'],[guests,'How many people are coming?'],[notes,'Anything else we should know?']] as const){
        await expect(control).toHaveJSProperty('required',true);await expect(control).toHaveAccessibleDescription('Use details shared with your host. '+hint);
        expect(await control.evaluate((n:HTMLInputElement)=>n.labels?.[0]?.textContent)).toMatch(/ \*$/);
    }
    const expected=await name.evaluate(n=>{const style=getComputedStyle(n);return {background:style.backgroundColor,radius:style.borderRadius,border:style.borderTopColor}});
    for(const input of [budget,guests]){
        const frame=input.locator('..');await expect(frame).toHaveCSS('background-color',expected.background);await expect(frame).toHaveCSS('border-radius',expected.radius);await expect(frame).toHaveCSS('border-top-color',expected.border);
    }
    await name.fill('A');await expect(page.locator('[data-configured-changes]')).toHaveText('1');await expect(page.locator('[data-instance-changes]')).toHaveText('1');
    await name.press('Tab');await expect(budget).toBeFocused();await expect(budget).toHaveCSS('outline-style','none');await expect(budget.locator('..')).toHaveCSS('outline-style','dashed');
    await budget.fill('120');await guests.fill('2');await notes.fill('Window seat');await page.getByRole('button',{name:'Continue',exact:true}).click();
    await expect(page.locator('[data-visit-submission]')).toHaveText(JSON.stringify({name:'A',budget:'120',guests:'2',notes:'Window seat'}));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});
test('explicit field and group variants retain precedence over configured controls',async({page})=>{
    await page.goto('/control-layout.html?composition&case=explicit&variant=filled');
    for(const label of ['Your name','Budget','Guests']){const input=page.getByRole('textbox',{name:label,exact:true});await expect(input).toHaveJSProperty('required',false);await expect(input).toHaveAttribute('data-variant','outline');expect(await input.evaluate((n:HTMLInputElement)=>n.labels?.[0]?.textContent)).not.toMatch(/ \*$/);}
    const inherited=page.getByRole('textbox',{name:'Inherited group',exact:true}),explicit=page.getByRole('textbox',{name:'Explicit group',exact:true});
    await expect(inherited).toHaveAttribute('data-variant','filled');await expect(explicit).toHaveAttribute('data-variant','filled');
    expect(await inherited.locator('..').evaluate(n=>getComputedStyle(n).backgroundColor)).not.toBe(await explicit.locator('..').evaluate(n=>getComputedStyle(n).backgroundColor));
    await expect(explicit.locator('..')).toHaveAttribute('data-variant','outline');
});

for(const source of ['settings','profile','tokens','root-tokens'])test(`autosizing follows live ${source} without remounting or editing`,async({page},info)=>{
    const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
    await page.setViewportSize({width:390,height:1000});await page.goto(`/control-layout.html?${source==='root-tokens'?'rootSizing':'composition'}`);
    await page.getByLabel('Fixture scheme',{exact:true}).selectOption('dark');await page.getByLabel('Fixture direction',{exact:true}).selectOption('rtl');
    const section=page.locator('[data-live-textarea-fixture]'),direct=section.getByRole('textbox',{name:'Live notes',exact:true});
    await page.getByLabel('Live sizing source',{exact:true}).selectOption(source);
    await direct.evaluate(n=>(window as any).__liveTextarea=n);
    const naturalHeight=async()=>{
        for(const field of [direct,section.getByRole('textbox',{name:'Live composed notes',exact:true})])await expect.poll(()=>field.evaluate(n=>{const s=getComputedStyle(n);return Math.abs(n.getBoundingClientRect().height-(4*parseFloat(s.lineHeight)+parseFloat(s.paddingTop)+parseFloat(s.paddingBottom)+parseFloat(s.borderTopWidth)+parseFloat(s.borderBottomWidth)))})).toBeLessThanOrEqual(2);
    };
    await naturalHeight();const small=(await direct.boundingBox())!.height;
    await page.getByRole('button',{name:'Toggle live typography',exact:true}).click();await naturalHeight();expect((await direct.boundingBox())!.height).toBeGreaterThan(small);
    await page.getByRole('button',{name:'Toggle live padding',exact:true}).click();await naturalHeight();
    expect(await direct.evaluate(n=>n===(window as any).__liveTextarea)).toBe(true);await expect(direct).toHaveValue('First line\nSecond line\nThird line\nFourth line');
    await direct.fill('Line\n'.repeat(20));await expect(direct).toHaveCSS('overflow-y','auto');const maxHeight=await direct.evaluate(n=>{const s=getComputedStyle(n);return 5*parseFloat(s.lineHeight)+parseFloat(s.paddingTop)+parseFloat(s.paddingBottom)+parseFloat(s.borderTopWidth)+parseFloat(s.borderBottomWidth)});expect((await direct.boundingBox())!.height).toBeCloseTo(maxHeight,0);
    await direct.fill('First line\nSecond line\nThird line\nFourth line');await page.getByRole('button',{name:'Toggle live padding',exact:true}).click();await page.getByRole('button',{name:'Toggle live typography',exact:true}).click();await naturalHeight();expect((await direct.boundingBox())!.height).toBe(small);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);expect(errors).toEqual([]);
    await section.screenshot({path:info.outputPath(`live-textarea-${source}.png`),animations:'disabled'});
});

test('conditional adornments do not leave empty frames or displaced text',async({page})=>{
    await page.goto('/control-layout.html?composition');const section=page.locator('[data-live-textarea-fixture]');
    for(const direction of ['ltr','rtl']){
        await page.getByLabel('Fixture direction',{exact:true}).selectOption(direction);
        const measure=()=>section.locator('input').evaluateAll(ns=>ns.map(n=>{const b=n.getBoundingClientRect(),s=getComputedStyle(n);return {width:b.width,start:getComputedStyle(n).direction==='rtl'?b.right-parseFloat(s.paddingRight)-parseFloat(s.borderRightWidth):b.left+parseFloat(s.paddingLeft)+parseFloat(s.borderLeftWidth)}}));
        const idle=await measure();expect(idle[1]).toEqual(idle[0]);expect(idle[2]).toEqual(idle[0]);
        const draft=section.getByRole('textbox',{name:'Conditional prefix',exact:true});await draft.fill('Keep my draft');await draft.press('Home');
        await expect(draft).toHaveCSS('outline-style','dashed');await expect(draft.locator('..')).toHaveCSS('outline-style','none');
        await draft.evaluate((n:HTMLInputElement)=>{(window as any).__adornedInput=n;n.setSelectionRange(2,6)});
        // An application update can reveal decoration while the user is editing.
        const toggle=page.getByRole('button',{name:'Toggle conditional adornments',exact:true});await toggle.evaluate((n:HTMLButtonElement)=>n.click());
        await expect(draft).toHaveValue('Keep my draft');await expect(draft).toBeFocused();
        await expect(draft).toHaveCSS('outline-style','none');await expect(draft.locator('..')).toHaveCSS('outline-style','dashed');
        expect(await draft.evaluate((n:HTMLInputElement)=>[n===(window as any).__adornedInput,n.selectionStart,n.selectionEnd])).toEqual([true,2,6]);
        expect(await section.locator('.faye-ui-input-adornment').allTextContents()).toEqual(['$','kg']);
        const active=await measure();expect(active[1]!.start).not.toBe(idle[1]!.start);
        await toggle.evaluate((n:HTMLButtonElement)=>n.click());expect(await measure()).toEqual(idle);await expect(draft).toHaveValue('Keep my draft');await expect(draft).toBeFocused();
        expect(await draft.evaluate((n:HTMLInputElement)=>[n===(window as any).__adornedInput,n.selectionStart,n.selectionEnd])).toEqual([true,2,6]);
    }
});
