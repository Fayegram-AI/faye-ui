import { expect, test, type Page } from '@playwright/test';

const submitted = (page: Page) => page.locator('form').evaluate((form: HTMLFormElement) => new FormData(form).getAll('city'));

for (const kind of ['combobox', 'autocomplete']) {
    test(`${kind} puts direct activation on the external input and releases outside focus on Tab`, async ({ page }) => {
        for (const [configuration, key] of [
            ['', 'Enter'], ['&modal&keep', 'Space'], ['&keep', 'click'],
            ['&focus=ref', 'Enter'], ['&focus=callback&keep&modal', 'Enter'],
        ] as const) {
            await page.goto('/structural.html?pickerBehavior&' + kind + configuration);
            const trigger = page.getByLabel('Show cities'), input = page.getByLabel('City', { exact: true });
            if (key === 'click') await trigger.evaluate((button: HTMLButtonElement) => button.click());
            else await trigger.press(key);
            await expect(input).toHaveAttribute('aria-expanded', 'true');
            await expect(input).toBeFocused();
            await expect(input).toHaveRole('combobox');
            expect(await input.evaluate(node => !!node.closest('[aria-hidden=true],[inert]'))).toBe(false);
            await page.keyboard.press('Tab');
            const next = page.getByLabel('Next field');
            await expect(next).toBeFocused();
            await expect(input).toHaveAttribute('aria-expanded', 'false');
            await expect(page.getByRole('listbox')).toHaveCount(0);
            expect(await next.evaluate(node => !!node.closest('[aria-hidden=true],[inert]'))).toBe(false);
        }
    });

    test(`${kind} respects popup action focus and explicit return destinations`, async ({ page }) => {
        for (const destination of ['', '&return']) {
            await page.goto('/structural.html?pickerBehavior&' + kind + '&focus=action' + destination);
            await page.getByLabel('Show cities').press('Enter');
            await expect(page.getByRole('button', { name: 'Help' })).toBeFocused();
            await page.keyboard.press('Shift+Escape');
            await expect(page.getByRole('button', { name: 'Help' })).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(page.getByLabel(destination ? 'Next field' : 'City', { exact: true })).toBeFocused();
            await expect(page.getByRole('listbox')).toHaveCount(0);
        }
    });

    test(`${kind} keeps popup actions in order and exits at the field's position`, async ({ page }) => {
        const trigger = page.getByLabel('Show cities'), next = page.getByLabel('Next field');
        const help = page.getByRole('button', { name: 'Help' }), more = page.getByRole('button', { name: 'More' });
        const field = page.getByLabel('City', { exact: true });
        for (const layout of ['', '&adjacent&keep&shadow&veto']) {
            await page.goto('/structural.html?pickerBehavior&focus=action&actions&' + kind + layout);
            await trigger.press('Enter');
            await expect(help).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(more).toBeFocused();
            await page.keyboard.press('Tab');
            if (layout.includes('veto')) {
                await expect(more).toBeFocused();
                await page.keyboard.press('Tab');
            }
            await expect(next).toBeFocused();
            await expect(field).toHaveAttribute('aria-expanded', 'false');
            await trigger.press('Enter');
            await expect(help).toBeFocused();
            await page.keyboard.press('Shift+Tab');
            await expect(page.getByLabel('Previous field')).toBeFocused();
            await expect(field).toHaveAttribute('aria-expanded', 'false');
            await trigger.press('Enter');
            await expect(help).toBeFocused();
            await next.focus();
            await expect(field).toHaveAttribute('aria-expanded', 'false');
            await expect(next).toBeFocused();
        }
        await page.goto('/structural.html?pickerBehavior&focus=action&disabledAction&' + kind);
        await trigger.press('Enter');
        await expect(field).toBeFocused();
        await expect(field).toHaveAttribute('aria-expanded', 'true');
    });

    test(`${kind} counts a radio group as one popup stop and skips editors outside the Tab order`, async ({ page }) => {
        const trigger = page.getByLabel('Show cities');
        const field = page.getByLabel('City', { exact: true });
        const selected = page.getByRole('radio', { name: 'All regions' });
        for (const layout of ['', '&actions&keep&shadow']) {
            await page.goto('/structural.html?pickerBehavior&focus=filter&' + kind + layout);
            await trigger.press('Enter');
            await expect(selected).toBeFocused();
            await page.keyboard.press('Tab');
            if (layout) {
                await expect(page.getByRole('button', { name: 'More' })).toBeFocused();
                await expect(field).toHaveAttribute('aria-expanded', 'true');
                await page.keyboard.press('Tab');
            }
            await expect(page.getByLabel('Next field')).toBeFocused();
            await expect(field).toHaveAttribute('aria-expanded', 'false');
            await trigger.press('Enter');
            await expect(selected).toBeFocused();
            await page.keyboard.press('Shift+Tab');
            await expect(page.getByLabel('Previous field')).toBeFocused();
            await expect(field).toHaveAttribute('aria-expanded', 'false');
        }
    });

    test(`${kind} supports hardware Tab and Escape after opening by touch`, async ({ browser, baseURL }) => {
        const page = await browser.newPage({ baseURL, hasTouch: true });
        try {
            for (const layout of ['', '&shadow']) {
                await page.goto('/structural.html?pickerBehavior&keep&' + kind + layout);
                const input = page.getByLabel('City', { exact: true });
                const popup = page.locator('[data-faye-ui-part="popup"]');
                await page.getByLabel('Show cities').tap();
                await expect(input).toHaveAttribute('aria-expanded', 'true');
                await expect(popup).toBeFocused();
                await expect(input).not.toBeFocused();
                expect(await popup.evaluate(node => !!node.closest('[aria-hidden=true],[inert]'))).toBe(false);
                await page.keyboard.press('Tab');
                await expect(page.getByLabel('Next field')).toBeFocused();
                await expect(input).toHaveAttribute('aria-expanded', 'false');
                await expect(page.getByRole('listbox')).toHaveCount(0);
                await page.getByLabel('Show cities').tap();
                await expect(popup).toBeFocused();
                await page.keyboard.press('Escape');
                await expect(input).toBeFocused();
                await expect(input).toHaveAttribute('aria-expanded', 'false');
                await page.keyboard.press('Tab');
                await expect(page.getByLabel('Next field')).toBeFocused();
            }
        } finally {
            await page.close();
        }
    });

    test(`${kind} respects a canceled outside press until a new gesture`, async ({ browser, baseURL }) => {
        const page = await browser.newPage({ baseURL, hasTouch: true });
        try {
            for (const layout of ['', '&focus=action&shadow&controlled']) {
                await page.goto('/structural.html?pickerBehavior&veto&actions&' + kind + layout);
                const input = page.getByLabel('City', { exact: true }), previous = page.getByLabel('Previous field');
                const start = layout ? page.getByRole('button', { name: 'Help' }) : page.locator('[data-faye-ui-part="popup"]');
                const press = () => layout ? previous.click() : previous.tap();
                await page.getByLabel('Show cities').tap();
                await expect(start).toBeFocused();
                await press();
                await expect(start).toBeFocused();
                await expect(input).toHaveAttribute('aria-expanded', 'true');
                await press();
                await expect(previous).toBeFocused();
                await expect(input).toHaveAttribute('aria-expanded', 'false');
            }
        } finally {
            await page.close();
        }
    });

    test(`${kind} respects an Escape guard on the input or popup without trapping Tab`, async ({ page }) => {
        for (const layout of ['', '&focus=action']) {
            await page.goto('/structural.html?pickerBehavior&guard&' + kind + layout);
            await page.getByLabel('Show cities').press('Enter');
            const target = layout ? page.getByRole('button', { name: 'Help' }) : page.getByLabel('City', { exact: true });
            await expect(target).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(page.getByRole('listbox')).toBeVisible();
            await expect(target).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(page.getByLabel('Next field')).toBeFocused();
        }
    });

    test(`${kind} respects an application moving focus out during activation`, async ({ page }) => {
        for (const layout of ['', '&shadow&controlled', '&defer&controlled', '&shadow&defer&focus=action', '&shadow&frame&focus=action']) {
            await page.goto('/structural.html?pickerBehavior&handoff&' + kind + layout);
            await page.getByLabel('Show cities').press('Enter');
            const next = page.getByLabel('Next field');
            await expect(next).toBeFocused();
            await expect(page.getByLabel('City', { exact: true })).toHaveAttribute('aria-expanded', 'false');
            await expect(page.locator('[data-faye-ui-part="popup"]')).toBeHidden();
            await expect(next).toBeFocused();
            expect(await next.evaluate(node => !!node.closest('[aria-hidden=true],[inert]'))).toBe(false);
        }

        await page.goto('/structural.html?pickerBehavior&handoff&frame&focus=action&shadow&controlled&veto&' + kind);
        await page.getByLabel('Show cities').click();
        await expect(page.getByRole('button', { name: 'Help' })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.getByLabel('City', { exact: true })).toBeFocused();
        await expect(page.getByRole('listbox')).toHaveCount(0);
    });

    test(`${kind} gives the inner picker one Escape before the containing dialog`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto('/structural.html?pickerBehavior&dialog&' + kind);
        const input = page.getByLabel('City', { exact: true });
        await input.fill('Ber');
        await expect(input).toHaveAttribute('aria-expanded', 'true');
        if (kind === 'autocomplete') {
            await input.press('ArrowDown');
            await expect(input).toHaveValue('Berlin');
        }
        await input.press('Escape');
        const expected = kind === 'autocomplete' ? 'Ber' : 'Oslo';
        // An immediate submit must not capture a preview during the exit transition.
        expect(await submitted(page)).toEqual([expected]);
        await expect(input).toHaveAttribute('aria-expanded', 'false');
        await expect(input).toHaveValue(expected);
        if (kind === 'autocomplete') await expect(input).toHaveAttribute('aria-autocomplete', 'both');
        // A portalled list may still be tracking the anchor during the dialog's
        // exit. Scaling the field can feed resize notifications back into it.
        const widths = await input.evaluateHandle(node => {
            const samples: number[] = [];
            function measure() {
                if (!node.isConnected) return;
                const width = node.getBoundingClientRect().width;
                if (width) samples.push(width);
                requestAnimationFrame(measure);
            }
            measure();
            return samples;
        });
        await input.press('Escape');
        await expect(page.locator('.faye-ui-dialog-popup')).toHaveCount(0);
        const samples = await widths.jsonValue();
        expect(samples.length).toBeGreaterThan(0);
        expect(Math.max(...samples) - Math.min(...samples)).toBeLessThan(0.5);
        expect(errors).toEqual([]);
    });

    test(`${kind} clears a closed field once without dismissing its dialog or applying a repeat`, async ({ page }) => {
        await page.goto('/structural.html?pickerBehavior&dialog&clear&closed&' + kind);
        const input = page.getByLabel('City', { exact: true });
        await input.fill('Ber');
        await page.keyboard.down('Escape');
        await expect(input).toHaveValue('');
        expect(await submitted(page)).toEqual(['']);
        await page.keyboard.down('Escape');
        await page.keyboard.up('Escape');
        await expect(input).toBeFocused();
        await input.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);
    });
}

test('releasing an opening press over a highlighted option leaves the list open', async ({ page }) => {
    await page.goto('/structural.html?pickerBehavior&combobox');
    const trigger = page.getByLabel('Show cities'), field = page.getByLabel('City', { exact: true });
    const oslo = page.getByRole('option', { name: 'Oslo' });
    // The trigger is below the field. When the list opens its first option
    // occupies the trigger's position without any movement of the pointer.
    const box = (await trigger.boundingBox())!;
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    try {
        await expect(oslo).toHaveAttribute('data-highlighted', '');
        await expect.poll(() => oslo.evaluate((node, { x, y }) => node.contains(document.elementFromPoint(x, y)), point)).toBe(true);
    } finally {
        await page.mouse.up();
    }
    await expect(field).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('option', { name: 'Lima' }).click();
    await expect(field).toHaveValue('Lima');
    await expect(field).toHaveAttribute('aria-expanded', 'false');
});

test('a popup search field starts empty and its trigger retains the selected form value', async ({ page }) => {
    await page.goto('/structural.html?pickerBehavior&inside');
    const trigger = page.getByLabel('Show cities');
    await trigger.press('Enter');
    const input = page.getByLabel('City', { exact: true });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await input.fill('Ber');
    await input.press('Escape');
    await expect(trigger).toBeFocused();
    expect(await submitted(page)).toEqual(['Oslo']);
});
