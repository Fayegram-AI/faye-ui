import { expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';

it.each(['combobox', 'autocomplete'])('%s exposes a read-only clear action as disabled and recovers when editable', kind => {
    const fixture = (readOnly: boolean) => <form>{kind === 'combobox'
        ? <Combobox.Root items={['One', 'Two']} name="choice" defaultValue="One" readOnly={readOnly}><Combobox.Input aria-label="Choice"/><Combobox.Clear aria-label="Clear choice"/></Combobox.Root>
        : <Autocomplete.Root items={['One', 'Two']} name="choice" defaultValue="One" readOnly={readOnly}><Autocomplete.Input aria-label="Choice"/><Autocomplete.Clear aria-label="Clear choice"/></Autocomplete.Root>}
    </form>;
    const view = render(fixture(true));
    const clear = screen.getByRole('button', { name: 'Clear choice' });
    expect(clear).toBeDisabled();
    fireEvent.click(clear);
    expect(screen.getByRole('combobox', { name: 'Choice' })).toHaveValue('One');
    expect(new FormData(view.container.querySelector('form')!).get('choice')).toBe('One');
    view.rerender(fixture(false));
    expect(clear).toBeEnabled();
    fireEvent.click(clear);
    expect(screen.getByRole('combobox', { name: 'Choice' })).toHaveValue('');
});
