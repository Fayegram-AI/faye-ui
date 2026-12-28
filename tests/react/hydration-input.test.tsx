import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Input } from '@fayegram-ai/faye-ui/controls/input';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';

it('ordinary client mounts emit no invented input changes', () => {
    const change = vi.fn();
    render(<><Input aria-label="Text" value="Initial" onValueChange={change}/>
        <Autocomplete.Root value="Oslo" onValueChange={change}><Autocomplete.Input aria-label="Destination"/></Autocomplete.Root>
        <Combobox.Root value="Oslo" onInputValueChange={change}><Combobox.Input aria-label="City"/></Combobox.Root></>);
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Text' })).toHaveValue('Initial');
    expect(screen.getByRole('combobox', { name: 'City' })).toHaveValue('Oslo');
});

it('input ref cleanup and configured custom native rendering are preserved', () => {
    const cleanup = vi.fn(), ref = vi.fn(() => cleanup);
    const view = render(<Input aria-label="Custom" render={<input data-custom="true"/>} ref={ref}/>);
    expect(ref).toHaveBeenCalledWith(screen.getByRole('textbox', { name: 'Custom' }));
    expect(screen.getByRole('textbox', { name: 'Custom' })).toHaveAttribute('data-custom', 'true');
    view.unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
});

it('disabled and read-only picker input contracts survive adaptation', () => {
    render(<><Autocomplete.Root value="Oslo" readOnly><Autocomplete.Input aria-label="Read only"/></Autocomplete.Root>
        <Combobox.Root value="Oslo" disabled><Combobox.Input aria-label="Disabled"/></Combobox.Root></>);
    expect(screen.getByRole('combobox', { name: 'Read only' })).toHaveAttribute('readonly');
    expect(screen.getByRole('combobox', { name: 'Disabled' })).toBeDisabled();
});
