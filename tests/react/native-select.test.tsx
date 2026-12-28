import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NativeSelect } from '@fayegram-ai/faye-ui/controls/native-select';

describe('native select with a decorative dropdown indicator', () => {
    it('keeps the ref, implicit label, form value and reset on the native select', () => {
        const ref = createRef<HTMLSelectElement>();
        render(<form aria-label="Project"><label>Role<NativeSelect ref={ref} name="role" defaultValue="member" required className="consumer-select"><option value="member">Member</option><option value="owner">Owner</option></NativeSelect></label></form>);
        const select = screen.getByRole('combobox', { name: 'Role' });
        const form = screen.getByRole('form') as HTMLFormElement;
        expect(ref.current).toBe(select);
        expect(select).toHaveClass('consumer-select');
        expect(select).toBeRequired();
        fireEvent.change(select, { target: { value: 'owner' } });
        expect(new FormData(form).get('role')).toBe('owner');
        form.reset();
        expect(select).toHaveValue('member');
        expect(screen.queryByRole('img')).toBeNull();
    });
    it('retains native multi-select and listbox rendering without a dropdown indicator', () => {
        render(<form aria-label="Lists"><NativeSelect multiple name="roles" aria-label="Roles" defaultValue={['member', 'owner']}><option value="member">Member</option><option value="owner">Owner</option></NativeSelect><NativeSelect htmlSize={4} aria-label="Visible list"><option>First</option></NativeSelect></form>);
        expect(screen.getAllByRole('listbox')).toHaveLength(2);
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).getAll('roles')).toEqual(['member', 'owner']);
        expect(screen.getByRole('form').querySelector('svg')).toBeNull();
    });
    it('does not leave a visible decoration when the native select is hidden', () => {
        const { container } = render(<NativeSelect hidden aria-label="Hidden choice"><option>A</option></NativeSelect>);
        expect(screen.queryByRole('combobox')).toBeNull();
        expect(container.querySelector('svg')).not.toBeVisible();
    });
});
