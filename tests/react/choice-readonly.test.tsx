import { createRef } from 'react';
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from '@fayegram-ai/faye-ui/controls/checkbox';
import { Switch } from '@fayegram-ai/faye-ui/controls/switch';

it.each([['checkbox', Checkbox.Root], ['switch', Switch.Root]] as const)(
    '%s preserves consumer clicks, refs and form values while suppressing read-only label forwarding',
    (role, Root) => {
        const ref = createRef<HTMLElement>();
        const onClick = vi.fn(), onCheckedChange = vi.fn();
        const view = render(<form><label><Root ref={ref} readOnly defaultChecked name="choice" value="yes" onClick={onClick} onCheckedChange={onCheckedChange}/>Choice</label></form>);
        const control = screen.getByRole(role, { name: 'Choice' });
        expect(ref.current).toBe(control);
        expect(fireEvent.click(control)).toBe(false);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(onCheckedChange).not.toHaveBeenCalled();
        expect(control).toBeChecked();
        expect(new FormData(view.container.querySelector('form')!).get('choice')).toBe('yes');

        // Preserve both native label cancellation and Base UI's handler contract.
        view.rerender(<form><label><Root ref={ref} defaultChecked name="choice" value="yes" onClick={event => { event.preventDefault(); event.preventBaseUIHandler(); }} onCheckedChange={onCheckedChange}/>Choice</label></form>);
        fireEvent.click(control);
        expect(control).toBeChecked();
        expect(onCheckedChange).not.toHaveBeenCalled();
    },
);
