import { expect, test, type Locator, type Page } from '@playwright/test';
import { observeTransitions } from '../helpers/transition-samples';

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
    const list: string[] = []; errors.set(page, list);
    page.on('pageerror', e => list.push(e.message));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/control-layout.html?behavior');
    await expect(page.locator('[data-behavior-fixture]')).toBeVisible();
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });
const frame = (node: Locator) => node.evaluate(n => {
    const s = getComputedStyle(n);
    return { height: n.getBoundingClientRect().height, minimum: 3 * parseFloat(s.lineHeight) + parseFloat(s.paddingTop) + parseFloat(s.paddingBottom) + parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth) };
});

test('tab frames contain their cross-axis content and full active underline', async ({ page }) => {
    const section = page.locator('[data-visual-observation-fixture]');
    for (const direction of ['ltr', 'rtl']) {
        await page.getByLabel('Fixture direction', { exact: true }).selectOption(direction);
        for (const density of ['comfortable', 'compact']) {
            await page.getByLabel('Fixture density', { exact: true }).selectOption(density);
            for (const vertical of [false, true]) {
                if (vertical) await section.getByRole('button', { name: 'Change tab orientation' }).click();
                for (const root of await section.locator('[data-fixture-tab-size]').all()) {
                    const list = root.getByRole('tablist');
                    const active = list.getByRole('tab').first();
                    await active.click();
                    await active.press(vertical ? 'ArrowDown' : direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
                    const next = list.getByRole('tab', { name: 'Activity', exact: true });
                    await expect(next).toBeFocused();
                    await page.keyboard.press('Enter');
                    await expect(next).toHaveAttribute('aria-selected', 'true');
                    await expect.poll(() => list.evaluate(n => {
                        const vertical = n.getAttribute('data-orientation') === 'vertical';
                        const box = n.getBoundingClientRect(), style = getComputedStyle(n);
                        const marker = n.querySelector('.faye-ui-tabs-indicator')!.getBoundingClientRect();
                        // DOMRect preserves fractional CSS pixels; clientWidth rounds them.
                        const inset = vertical ? (style.direction === 'rtl' ? marker.left - box.left - parseFloat(style.borderLeftWidth) : box.right - parseFloat(style.borderRightWidth) - marker.right) : box.bottom - parseFloat(style.borderBottomWidth) - marker.bottom;
                        return { overflow: vertical ? n.scrollWidth - n.clientWidth : n.scrollHeight - n.clientHeight, clipped: inset < -0.1 };
                    })).toEqual({ overflow: 0, clipped: false });
                }
                if (vertical) await section.getByRole('button', { name: 'Change tab orientation' }).click();
            }
        }
        const scrolling = section.locator('[data-fixture-overflow-tabs]');
        const list = scrolling.getByRole('tablist');
        expect(await list.evaluate(n => n.scrollWidth > n.clientWidth)).toBe(true);
        await scrolling.getByRole('button', { name: 'Scroll to next tabs' }).click();
        await expect.poll(() => list.evaluate(n => Math.abs(n.scrollLeft))).toBeGreaterThan(0);
        expect(await list.evaluate(n => n.scrollHeight - n.clientHeight)).toBe(0);
        await list.getByRole('tab', { name: 'Settings', exact: true }).click();
        await expect(list.getByRole('tab', { name: 'Settings', exact: true })).toHaveAttribute('aria-selected', 'true');
    }
});

test('entry placeholders stay readable and follow their local theme', async ({ page }) => {
    for (const scheme of ['light', 'dark']) {
        await page.getByLabel('Fixture scheme', { exact: true }).selectOption(scheme);
        const section = page.locator('[data-fixture-placeholders]');
        const inputs = section.locator('[placeholder]');
        await expect(inputs).toHaveCount(10);
        const metrics = await inputs.evaluateAll(nodes => nodes.map(n => {
            const s = getComputedStyle(n, '::placeholder');
            const probe = document.createElement('span');
            probe.style.color = 'var(--faye-ui-color-placeholder)'; n.parentElement!.append(probe);
            const expected = getComputedStyle(probe).color; probe.remove();
            let ancestor: Element | null = n, background = '';
            while (ancestor) { background = getComputedStyle(ancestor).backgroundColor; if (background !== 'rgba(0, 0, 0, 0)') break; ancestor = ancestor.parentElement; }
            const luminance = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => v / 255).reduce((sum, v, i) => sum + (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][i]!, 0);
            const fg = luminance(s.color), bg = luminance(background);
            return { family: n.className, color: s.color, expected, opacity: s.opacity, contrast: (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) };
        }));
        for (const result of metrics) {
            expect(result.color, result.family).toBe(result.expected);
            expect(result.opacity, result.family).toBe('1');
            expect(result.contrast, result.family).toBeGreaterThanOrEqual(4.5);
        }
        await section.evaluate(n => (n as HTMLElement).style.setProperty('--faye-ui-color-placeholder', 'rgb(110, 80, 150)'));
        for (const input of await inputs.all()) expect(await input.evaluate(n => getComputedStyle(n, '::placeholder').color)).toBe('rgb(110, 80, 150)');
        await section.evaluate(n => (n as HTMLElement).style.removeProperty('--faye-ui-color-placeholder'));
        const search = section.getByRole('combobox', { name: 'Fixture search', exact: true });
        await search.click();
        await expect(search).toBeInViewport();
        await search.fill('Act'); await page.getByRole('option', { name: 'Activity', exact: true }).click();
        await expect(search).toHaveValue('Activity');
        const toolbar = section.getByRole('textbox', { name: 'Fixture toolbar search', exact: true });
        await toolbar.fill('Trip'); await expect(toolbar).toHaveValue('Trip');
    }
});

test('tab underline animates along its active axis and respects reduced motion', async ({ page }) => {
    const section = page.locator('[data-visual-observation-fixture]');
    const root = section.locator('[data-fixture-tab-size=md]');
    const list = root.getByRole('tablist');
    await root.scrollIntoViewIfNeeded();
    const position = () => list.evaluate(n => {
        const box = n.getBoundingClientRect(), marker = n.querySelector('.faye-ui-tabs-indicator')!.getBoundingClientRect();
        return n.getAttribute('data-orientation') === 'vertical' ? marker.top - box.top : marker.left - box.left;
    });
    const sample = () => list.evaluate(n => new Promise<{ position: number; overflow: number }[]>(resolve => {
        const frames: { position: number; overflow: number }[] = [], start = performance.now();
        const record = () => {
            const box = n.getBoundingClientRect(), marker = n.querySelector('.faye-ui-tabs-indicator')!.getBoundingClientRect(), vertical = n.getAttribute('data-orientation') === 'vertical';
            frames.push({ position: vertical ? marker.top - box.top : marker.left - box.left, overflow: vertical ? n.scrollWidth - n.clientWidth : n.scrollHeight - n.clientHeight });
            if (performance.now() - start < 400) requestAnimationFrame(record); else resolve(frames);
        };
        requestAnimationFrame(record);
    }));
    for (const vertical of [false, true]) {
        if (vertical) await section.getByRole('button', { name: 'Change tab orientation' }).click();
        await list.getByRole('tab', { name: 'Overview', exact: true }).click();
        await expect.poll(position).toBeCloseTo(0, 1);
        const [frames] = await Promise.all([sample(), list.getByRole('tab', { name: 'Activity', exact: true }).click()]);
        const end = await position();
        expect(end).toBeGreaterThan(10);
        expect(frames.some(frame => frame.position > .5 && frame.position < end - .5)).toBe(true);
        expect(frames.every(frame => frame.overflow === 0)).toBe(true);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const [frames] = await Promise.all([sample(), list.getByRole('tab', { name: 'Overview', exact: true }).click()]);
    const values = frames.map(frame => Math.round(frame.position * 100) / 100);
    expect(new Set(values).size).toBeLessThanOrEqual(2);
    await expect.poll(position).toBeCloseTo(0, 1);
});

test('changing direction realigns untouched active tabs without resetting selection or focus', async ({ page }) => {
    const section = page.locator('[data-visual-observation-fixture]');
    for (const direction of ['rtl', 'ltr']) {
        await page.getByLabel('Fixture direction', { exact: true }).focus();
        await page.getByLabel('Fixture direction', { exact: true }).selectOption(direction);
        for (const root of await section.locator('[data-fixture-tab-size]').all()) {
            const active = root.getByRole('tab', { selected: true });
            await expect(active).toHaveText('Overview');
            await expect.poll(() => root.evaluate(n => {
                const tab = n.querySelector('[aria-selected=true]')!.getBoundingClientRect();
                const marker = n.querySelector('.faye-ui-tabs-indicator')!.getBoundingClientRect();
                return Math.abs(tab.left - marker.left) + Math.abs(tab.width - marker.width);
            })).toBeLessThan(.1);
        }
        await expect(page.getByLabel('Fixture direction', { exact: true })).toBeFocused();
    }
});

test('a disclosure reveals the focused action and keeps the same pointer target during entry', async ({ page }) => {
    for (const name of ['accordion', 'collapsible', 'collapse']) {
        const section = page.locator(`[data-reveal="${name}"]`);
        const trigger = section.getByRole('button', { name: 'Show details' });
        const action = section.getByRole('button', { name: 'Open preview' });
        const panel = section.locator('[data-panel]');
        const initial = await section.evaluate(node => node.scrollHeight);
        await trigger.press('Enter');
        await page.keyboard.press('Tab');
        await expect(action).toBeFocused();
        // Tab can select a control while it is clipped. Check both edges and
        // the painted target after the browser has scrolled to the field.
        await expect.poll(() => action.evaluate(button => {
            const rect = button.getBoundingClientRect();
            const frame = button.closest('[data-reveal]')!.getBoundingClientRect();
            const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
            return rect.top >= frame.top && rect.bottom <= frame.bottom && button.contains(target);
        }), name).toBe(true);
        await trigger.press('Enter');
        await expect(panel).toHaveAttribute('hidden');
        expect(await section.evaluate(node => node.scrollHeight)).toBe(initial);
        await trigger.click();
        await action.click({ delay: 80 });
        await expect(action).toHaveAttribute('data-activated', 'true');
        await trigger.click();
        await expect(panel).toHaveAttribute('hidden');
    }
});

test('presence uses separate theme entry and exit timing and removes inactive content from interaction', async ({ page }) => {
    const motion = page.locator('[data-motion="Presence"]');
    await expect(motion).toHaveAttribute('data-state', 'entered');
    await expect(motion).toHaveCSS('transition-duration', '0.18s');
    await expect(motion).toHaveCSS('transition-timing-function', 'linear');
    await expect(motion).toHaveCSS('opacity', '1');
    // Sample the exit on its own timeline, then let it finish and check cleanup.
    const read = await observeTransitions(page, {
        trigger: '[data-motion="Presence"][data-state="exiting"]',
        attributes: ['data-state'],
        property: 'opacity',
    });
    await page.getByRole('button', { name: 'Toggle presence', exact: true }).click();
    await expect(page.locator('[data-exits]')).toHaveText('5');
    const exits = await read();
    expect(exits).toHaveLength(1);
    const { duration, samples } = exits[0]!;
    expect(duration).toBeCloseTo(420, 1);
    expect(samples[0]!.opacity).toBeGreaterThan(samples.at(-1)!.opacity);
    for (const frame of samples) {
        expect(frame.opacity).toBeGreaterThan(0);
        expect(frame.opacity).toBeLessThan(1);
        expect(frame.inert).toBe(true);
        expect(frame.easing).toBe('ease-in');
    }
    await expect(motion).toHaveCount(0);
    await expect(page.locator('[data-motion="Collapse"]')).toHaveAttribute('hidden', '');
});

test('all motion effects recover from interrupted exit and clean up on immediate unmount', async ({ page }) => {
    async function interruptExit(actionName: string) {
        // Reverse in the browser as soon as the content enters the exiting state.
        return page.evaluate(name => new Promise<boolean>(resolve => {
            const button = (label: string) => [...document.querySelectorAll<HTMLButtonElement>('button')].find(node => node.textContent === label)!;
            button('Toggle presence').click();
            const interrupt = () => {
                const content = document.querySelector('[data-motion="Fade"]');
                if (!content) { resolve(false); return; }
                if (content.getAttribute('data-state') !== 'exiting') { requestAnimationFrame(interrupt); return; }
                button(name).click(); resolve(true);
            };
            requestAnimationFrame(interrupt);
        }), actionName);
    }
    expect(await interruptExit('Toggle presence')).toBe(true);
    for (const name of ['Presence', 'Fade', 'Slide', 'Scale', 'Collapse']) {
        await expect(page.locator(`[data-motion="${name}"]`)).toHaveAttribute('data-state', 'entered');
        await expect(page.getByRole('button', { name: `${name} content`, exact: true })).toBeEnabled();
    }
    // Outlive the original exit timeout: cancellation must prevent stale callbacks/unmounts.
    await page.waitForTimeout(550);
    await expect(page.locator('[data-exits]')).toHaveText('0');
    await expect(page.locator('[data-motion]')).toHaveCount(5);
    expect(await interruptExit('Toggle motion mounting')).toBe(true);
    await page.waitForTimeout(550);
    await expect(page.locator('[data-exits]')).toHaveText('0');
});

test('reduced motion retains state feedback and completes exits without animated transforms', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Toggle presence', exact: true }).click();
    await expect(page.locator('[data-exits]')).toHaveText('5');
    await page.getByRole('button', { name: 'Toggle presence', exact: true }).click();
    for (const node of await page.locator('[data-motion]').all()) {
        await expect(node).toHaveAttribute('data-state', 'entered');
        await expect(node).toHaveCSS('transform', 'none');
        await expect(node).toHaveCSS('transition-property', 'none');
        await expect(node).toHaveCSS('opacity', '1');
    }
});

test('autosizing textarea tracks typography changes with unchanged value and width', async ({ page }) => {
    const field = page.getByRole('textbox', { name: 'Typography notes', exact: true });
    await page.getByRole('button', { name: 'Change textarea typography' }).click();
    await expect.poll(async () => { const f = await frame(field); return Math.abs(f.height - f.minimum); }).toBeLessThan(1);
    await field.fill('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight');
    await expect(field).toHaveCSS('overflow-y', 'auto');
    await page.getByRole('button', { name: 'Change textarea typography' }).click();
    await field.fill('Short again');
    const f = await frame(field); expect(Math.abs(f.height - f.minimum)).toBeLessThan(1);
});

test('autosizing textarea follows changed form ownership and canceled resets', async ({ page }) => {
    const field = page.getByRole('textbox', { name: 'Form notes', exact: true });
    const initial = (await field.boundingBox())!.height;
    await page.getByRole('button', { name: 'Move textarea to other form' }).click();
    await field.fill('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight');
    expect((await field.boundingBox())!.height).toBeGreaterThan(initial * 2);
    await page.getByRole('checkbox', { name: 'Cancel reset' }).check();
    await page.getByRole('button', { name: 'Reset second form' }).click();
    await expect(field).toHaveValue('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight');
    await page.getByRole('checkbox', { name: 'Cancel reset' }).uncheck();
    await page.getByRole('button', { name: 'Reset second form' }).click();
    await expect(field).toHaveValue('Initial notes');
    await expect.poll(async () => (await field.boundingBox())!.height).toBeCloseTo(initial, 1);
});

test('autosizing textarea reflows on width changes without losing native values', async ({ page }) => {
    const field = page.getByRole('textbox', { name: 'Form notes', exact: true });
    const text = 'Readable wrapping content '.repeat(12);
    await field.fill(text);
    const wide = (await field.boundingBox())!.height;
    await field.evaluate(n => { n.style.width = '140px'; });
    await expect.poll(async () => (await field.boundingBox())!.height).toBeGreaterThan(wide);
    await field.evaluate(n => { n.style.width = '300px'; });
    await expect.poll(async () => (await field.boundingBox())!.height).toBeCloseTo(wide, 1);
    expect(await page.locator('#fixture-form-a').evaluate((form: HTMLFormElement) => new FormData(form).get('notes'))).toBe(text);
});

test('controlled command palette clears its search when closed by its parent', async ({ page }) => {
    await page.getByRole('button', { name: 'Open commands' }).click();
    const input = page.getByRole('combobox', { name: 'Commands', exact: true });
    await input.fill('archive');
    await expect(page.getByRole('option', { name: 'Archive project' })).toBeVisible();
    await page.locator('[data-external-close]').evaluate((n: HTMLButtonElement) => n.click());
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByRole('button', { name: 'Open commands' }).click();
    await expect(input).toHaveValue('');
    await input.fill('new');
    await input.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Create project' })).toHaveAttribute('data-highlighted', '');
    await input.press('Enter');
    await expect(page.locator('[data-command-selection]')).toHaveText('create');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Open commands' })).toBeFocused();
});

test('command palette preserves disabled actions, no-results recovery and Escape focus return', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Open commands' });
    await trigger.click();
    const input = page.getByRole('combobox', { name: 'Commands', exact: true });
    await expect(page.getByRole('option', { name: 'Publish project' })).toHaveAttribute('aria-disabled', 'true');
    await input.fill('no matching command');
    await expect(page.getByText('No matching commands')).toBeVisible();
    await input.press('Enter');
    await expect(page.locator('[data-command-selection]')).toHaveText('');
    await input.fill('archive');
    await expect(page.getByRole('option', { name: 'Archive project' })).toBeVisible();
    await input.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await expect(input).toHaveValue('');
});


test('a clear-first command palette keeps focus and handles one Escape at a time', async ({ page }) => {
    await page.goto('/control-layout.html?behavior&clearFirst');
    const trigger = page.getByRole('button', { name: 'Open commands' });
    await trigger.click();
    const input = page.getByRole('combobox', { name: 'Commands', exact: true });
    for (const text of ['archive', 'no matching command']) {
        await input.fill(text);
        await page.keyboard.down('Escape');
        await expect(input).toHaveValue('');
        await expect(input).toBeFocused();
        await expect(page.getByRole('option', { name: 'Create project' })).toBeVisible();
        await page.keyboard.down('Escape'); // Auto-repeat must not also close.
        await page.keyboard.up('Escape');
        await expect(input).toBeFocused();
    }
    await input.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(trigger).toBeFocused();
});

test('rating resets follow late and replaced form owners without leaving stale visual or read-only values', async ({ page }) => {
    const section = page.locator('[data-form-lifecycle-fixture]');
    const mount = section.getByRole('button', {name:'Mount or replace form'});
    const rating = section.getByRole('group', {name:'Resettable rating'});
    for (const owner of ['late', 'replaced']) {
        await rating.getByRole('radio', {name:'4 of 5', exact:true}).locator('..').click();
        await expect(section.locator('[data-lifecycle-rating]')).toHaveText('Rating state: 4');
        await mount.click();
        await section.getByLabel('Cancel lifecycle reset').check();
        await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
        await expect(rating.getByRole('radio', {name:'4 of 5', exact:true})).toBeChecked();
        await section.getByLabel('Cancel lifecycle reset').uncheck();
        await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
        await expect(rating.getByRole('radio', {name:'2 of 5', exact:true})).toBeChecked();
        await expect(rating.locator('[data-selected] input')).toHaveAttribute('value', '2');
        await expect(section.locator('[data-lifecycle-rating]')).toHaveText('Rating state: 2');
    }
    await section.getByLabel('Rerender on reset', {exact:true}).check();
    await rating.getByRole('radio', {name:'4 of 5', exact:true}).locator('..').click();
    await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
    await expect(rating.getByRole('radio', {name:'2 of 5', exact:true})).toBeChecked();
    await expect(section.locator('[data-lifecycle-rating]')).toHaveText('Rating state: 2');
    await rating.getByRole('radio', {name:'5 of 5', exact:true}).locator('..').click();
    await section.getByRole('button', {name:'Toggle rating read-only'}).click();
    await mount.click();
    await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
    await expect(section.getByRole('img', {name:'Resettable rating: 2 of 5', exact:true})).toBeVisible();
    expect(await page.locator('#lifecycle-form').evaluate(form => new FormData(form as HTMLFormElement).get('score'))).toBe('2');
});

test('autosize textarea remeasures after resets from late or replaced forms and preserves canceled edits', async ({ page }) => {
    const section = page.locator('[data-form-lifecycle-fixture]');
    const notes = section.getByRole('textbox', {name:'Resettable notes'});
    const initial = (await notes.boundingBox())!.height;
    for (const owner of ['late', 'replaced']) {
        await notes.fill('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight');
        await expect.poll(async () => (await notes.boundingBox())!.height).toBeGreaterThan(initial * 2);
        const tall = (await notes.boundingBox())!.height;
        await section.getByRole('button', {name:'Mount or replace form'}).click();
        await section.getByLabel('Cancel lifecycle reset').check();
        await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
        expect((await notes.boundingBox())!.height).toBeCloseTo(tall, 1);
        await expect(notes).toHaveValue('One\nTwo\nThree\nFour\nFive\nSix\nSeven\nEight');
        await section.getByLabel('Cancel lifecycle reset').uncheck();
        await section.getByRole('button', {name:'Reset lifecycle form', exact:true}).click();
        await expect(notes).toHaveValue('Initial notes');
        await expect.poll(async () => (await notes.boundingBox())!.height).toBeCloseTo(initial, 1);
    }
});

test('read-only rating keeps disabled appearance and cannot preview or enter the tab order', async ({ page }) => {
    const rating = page.getByRole('img', {name:'Unavailable rating: 3 of 5'});
    const opacity = await rating.evaluate(node => String(Number(getComputedStyle(node).getPropertyValue('--faye-ui-opacity-disabled').trim())));
    await expect(rating).toHaveCSS('opacity', opacity);
    await rating.hover();
    await expect(rating.locator('[data-preview]')).toHaveCount(0);
    expect(await rating.evaluate(node => (node as HTMLElement).tabIndex)).toBe(-1);
});

test('controlled rating preserves application values and accepts an application reset update', async ({ page }) => {
    const form = page.locator('[data-controlled-rating-fixture]');
    const rating = form.getByRole('group', {name:'Application rating'});
    await rating.getByRole('radio', {name:'4 of 5', exact:true}).locator('..').click();
    await form.getByRole('button', {name:'Reset application rating', exact:true}).click();
    await expect(rating.getByRole('radio', {name:'4 of 5', exact:true})).toBeChecked();
    expect(await form.evaluate(node => new FormData(node as HTMLFormElement).get('controlled-score'))).toBe('4');
    await form.getByLabel('Update application rating on reset').check();
    await form.getByRole('button', {name:'Reset application rating', exact:true}).click();
    await expect(rating.getByRole('radio', {name:'3 of 5', exact:true})).toBeChecked();
    await expect(rating.locator('[data-selected] input')).toHaveAttribute('value', '3');
    expect(await form.evaluate(node => new FormData(node as HTMLFormElement).get('controlled-score'))).toBe('3');
});

const packingGeometry = (packed: Locator) => packed.evaluate(node => {
    const outer = node.getBoundingClientRect(), style = getComputedStyle(node);
    const boxes = [...node.children].map(child => child.getBoundingClientRect());
    const left = outer.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
    const right = outer.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const top = outer.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
    const bottom = outer.bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
    const ordered = boxes.slice(0, 2).sort((a, b) => a.left - b.left);
    return {
        left: Math.min(...boxes.map(box => box.left)) - left,
        right: right - Math.max(...boxes.map(box => box.right)),
        top: Math.min(...boxes.map(box => box.top)) - top,
        bottom: bottom - Math.max(...boxes.map(box => box.bottom)),
        gap: ordered[1]!.left - ordered[0]!.right,
        rowGap: boxes[2]!.top - boxes[0]!.bottom,
        overlaps: boxes.some((a, i) => boxes.slice(i + 1).some(b => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1)),
    };
});

test('packed masonry preserves asymmetric padding and borders in both box models and directions', async ({ page }) => {
    const packed = page.locator('[data-padded-packing]');
    for (const direction of ['ltr', 'rtl']) {
        await page.getByLabel('Fixture direction').selectOption(direction);
        for (const model of ['border-box', 'content-box']) {
            if (await packed.evaluate(node => getComputedStyle(node).boxSizing) !== model)
                await page.getByRole('button', { name: 'Change packing box sizing' }).click();
            await expect.poll(async () => {
                const { gap, rowGap, overlaps, ...edges } = await packingGeometry(packed);
                return !overlaps && Object.values(edges).every(value => Math.abs(value) <= 1);
            }).toBe(true);
            expect((await packingGeometry(packed)).gap).toBeCloseTo(12, 1);
            expect((await packingGeometry(packed)).rowGap).toBeCloseTo(20, 1);
        }
    }
});

test('packed masonry reflows when styled gaps change with stable children', async ({ page }) => {
    const packed = page.locator('[data-padded-packing]');
    await expect.poll(async () => (await packingGeometry(packed)).gap).toBeCloseTo(12, 1);
    await page.getByRole('button', { name: 'Change packing gap' }).click();
    await expect.poll(async () => (await packingGeometry(packed)).gap).toBeCloseTo(32, 1);
    expect((await packingGeometry(packed)).rowGap).toBeCloseTo(20, 1);
    await page.getByRole('button', { name: 'Change packing gap' }).click();
    await expect.poll(async () => (await packingGeometry(packed)).gap).toBeCloseTo(12, 1);
});

test('retained presence exposes only mounted refs and preserves entry exit and inert behavior', async ({ page }) => {
    const section = page.locator('[data-mount-layout-fixture]');
    const inspect = section.getByRole('button', { name: 'Inspect retained reference' });
    const reference = section.locator('[data-retained-reference]');
    const motion = section.locator('[data-retained-presence]');
    await section.getByRole('button', { name: 'Toggle retained content' }).click();
    await inspect.click();
    await expect(reference).toHaveText('Connected element');
    await expect(motion).toHaveAttribute('hidden', '');
    await expect(motion).toHaveAttribute('inert', '');
    await section.getByRole('button', { name: 'Toggle retained visibility' }).click();
    await expect(motion).toHaveAttribute('data-state', 'entered');
    await expect(motion.getByRole('button')).toBeVisible();
    await section.getByRole('button', { name: 'Toggle retained visibility' }).click();
    await expect(section.locator('[data-retained-exits]')).toHaveText('Completed exits: 1');
    await expect(motion).toHaveAttribute('hidden', '');
    await inspect.click();
    await expect(reference).toHaveText('Connected element');
    await section.getByRole('button', { name: 'Toggle retained content' }).click();
    await expect(motion).toHaveCount(0);
    await inspect.click();
    await expect(reference).toHaveText('No element');
});
