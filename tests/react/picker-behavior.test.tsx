import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Combobox as Primitive } from '@base-ui/react/combobox';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Autocomplete } from '@fayegram-ai/faye-ui/controls/autocomplete';
import { componentSettings, mergeComponentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';

const cities = [{ name: 'Oslo', code: 'OSL' }, { name: 'Lima', code: 'LIM' }];
const oslo = cities[0]!;
const mapping = { items: cities, itemToStringLabel: (city: typeof oslo) => city.name, itemToStringValue: (city: typeof oslo) => city.code };
const field = (name = 'City') => screen.getByRole('combobox', { name }) as HTMLInputElement;
const entries = () => new FormData(field().form!).getAll('city');
const escape = (input = field()) => fireEvent.keyDown(input, { key: 'Escape' });

it('restores the selected label once and never revives a selection removed by editing', () => {
    const parent = vi.fn(), query = vi.fn(), value = vi.fn();
    render(<form onKeyDown={parent}>
        <Combobox.Root {...mapping} open={false} name="city" defaultValue={oslo} onValueChange={value} onInputValueChange={query}>
            <Combobox.Input aria-label="City"/><Combobox.Clear aria-label="Clear"/>
        </Combobox.Root>
    </form>);
    fireEvent.change(field(), { target: { value: 'Ber' } });
    query.mockClear();
    escape();
    expect(field()).toHaveValue('Oslo');
    expect(entries()).toEqual(['OSL']);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith('Oslo', expect.objectContaining({ reason: 'escape-key' }));
    expect(value).not.toHaveBeenCalled();
    expect(parent).not.toHaveBeenCalled();
    escape();
    expect(parent).toHaveBeenCalledTimes(1);
    fireEvent.change(field(), { target: { value: '' } });
    fireEvent.change(field(), { target: { value: 'Another' } });
    escape();
    expect(field()).toHaveValue('');
    expect(entries()).toEqual(['']);
});

it('canceling composition over the full label keeps the committed city visible and submitted', () => {
    const query = vi.fn(), change = vi.fn();
    render(<form><Combobox.Root {...mapping} open={false} name="city" defaultValue={oslo}
        onInputValueChange={query} onValueChange={change}>
        <Combobox.Input aria-label="City"/>
    </Combobox.Root></form>);
    const input = field();
    function replace(result: string) {
        input.select();
        fireEvent.compositionStart(input);
        fireEvent.change(input, { target: { value: '京' } });
        fireEvent.compositionEnd(input, { data: result, target: { value: result } });
    }
    replace('');
    expect(input).toHaveValue('Oslo');
    expect(entries()).toEqual(['OSL']);
    expect(query).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();

    replace('京都');
    expect(input).toHaveValue('京都');
    expect(query).toHaveBeenCalledTimes(1);
    expect(entries()).toEqual(['OSL']);
    fireEvent.change(input, { target: { value: '' } });
    escape();
    expect(input).toHaveValue('');
    expect(entries()).toEqual(['']);
});

it('maps projected values through grouped items, including when the current label changes', () => {
    const options = (label: string) => Primitive.createItems<typeof oslo, string>(
        [{ items: [{ name: label, code: 'OSL' }] }],
        { getValue: item => item.code, getLabel: item => item.name },
    );
    const example = (label: string) => <form><Combobox.Root name="city" open={false} items={options(label)} defaultValue="OSL">
        <Combobox.Input aria-label="City"/>
    </Combobox.Root></form>;
    const view = render(example('Oslo'));
    expect(field()).toHaveValue('Oslo');
    fireEvent.change(field(), { target: { value: 'Ber' } });
    view.rerender(example('Oslo, Norway'));
    escape();
    expect(field()).toHaveValue('Oslo, Norway');
    expect(entries()).toEqual(['OSL']);
});

it('keeps a draft across equivalent objects and restores the latest label', () => {
    const example = (selected: typeof oslo) => <form><Combobox.Root {...mapping} name="city" value={selected}
        open={false} isItemEqualToValue={(item, value) => item.code === value.code}>
        <Combobox.Input aria-label="City"/>
    </Combobox.Root></form>;
    const view = render(example(oslo));
    fireEvent.change(field(), { target: { value: 'Ber' } });
    view.rerender(example({ ...oslo, name: 'Oslo, Norway' }));
    expect(field()).toHaveValue('Ber');
    escape();
    expect(field()).toHaveValue('Oslo, Norway');
    expect(entries()).toEqual(['OSL']);
    fireEvent.change(field(), { target: { value: 'Ber' } });
    view.rerender(example(cities[1]!));
    expect(field()).toHaveValue('Lima');
    expect(entries()).toEqual(['LIM']);
});

it.each([false, true])('multiple selection keeps its separate filter and form entries until requested to clear (%s)', clear => {
    const change = vi.fn();
    render(<form><Combobox.Root {...mapping} name="city" multiple defaultValue={cities} defaultInputValue="Ber"
        escapeBehavior={clear ? 'clear-when-closed' : undefined} onValueChange={change}>
        <Combobox.Input aria-label="City"/>
    </Combobox.Root></form>);
    escape();
    expect(field()).toHaveValue('');
    expect(entries()).toEqual(clear ? [] : ['OSL', 'LIM']);
    escape();
    expect(change).toHaveBeenCalledTimes(clear ? 1 : 0);
});

it('a canceled clear leaves the visible draft and selection together', () => {
    const query = vi.fn();
    render(<form><Combobox.Root {...mapping} name="city" defaultValue={oslo} defaultInputValue="Ber"
        escapeBehavior="clear-when-closed" onValueChange={(_, details) => details.cancel()} onInputValueChange={query}>
        <Combobox.Input aria-label="City"/>
    </Combobox.Root></form>);
    escape();
    expect(query).not.toHaveBeenCalled();
    expect(field()).toHaveValue('Ber');
    expect(entries()).toEqual(['OSL']);
});

it('an explicit Clear and deleting the last character honor a veto and publish one query per edit', () => {
    const query = vi.fn();
    let veto = true;
    render(<form><Combobox.Root {...mapping} name="city" defaultValue={oslo} open={false}
        onValueChange={(_, details) => { if (veto) details.cancel(); }} onInputValueChange={query}>
        <Combobox.Input aria-label="City"/><Combobox.Clear aria-label="Clear"/>
    </Combobox.Root></form>);
    const clear = screen.getByRole('button', { name: 'Clear' });
    fireEvent.click(clear);
    expect(query).not.toHaveBeenCalled();
    expect(field()).toHaveValue('Oslo');
    fireEvent.change(field(), { target: { value: '' } });
    expect(field()).toHaveValue('Oslo');
    expect(entries()).toEqual(['OSL']);
    veto = false;
    query.mockClear();
    fireEvent.click(clear);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith('', expect.objectContaining({ reason: 'clear-press' }));
    expect(field()).toHaveValue('');
    expect(entries()).toEqual(['']);
    escape();
    expect(field()).toHaveValue('');
});

it('restores on an accepted close even without a mounted popup, and respects a controlled refusal', () => {
    const query = vi.fn(), parent = vi.fn();
    const example = (open?: boolean) => <form key={String(open)} onKeyDown={parent}>
        <Combobox.Root {...mapping} name="city" defaultValue={oslo} open={open} defaultOpen
            defaultInputValue="Ber" onInputValueChange={query}>
            <Combobox.Input aria-label="City"/>
        </Combobox.Root>
    </form>;
    const view = render(example(true));
    escape();
    expect(field()).toHaveValue('Ber');
    expect(query).not.toHaveBeenCalled();
    view.rerender(example());
    escape();
    expect(field()).toHaveValue('Oslo');
    expect(entries()).toEqual(['OSL']);
    escape();
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith('Oslo', expect.objectContaining({ reason: 'escape-key' }));
    expect(parent).toHaveBeenCalledTimes(1);
});

it('a rejected controlled update preserves the independently owned half of a clear', () => {
    const example = (controlQuery: boolean) => <form key={String(controlQuery)}><Combobox.Root {...mapping} name="city"
        {...(controlQuery ? { inputValue: 'Ber', defaultValue: oslo } : { value: oslo, defaultInputValue: 'Ber' })}
        escapeBehavior="clear-when-closed"><Combobox.Input aria-label="City"/></Combobox.Root></form>;
    const view = render(example(true));
    for (const controlled of [true, false]) {
        view.rerender(example(controlled));
        escape();
        expect(field()).toHaveValue('Ber');
        expect(entries()).toEqual(['OSL']);
    }
});

it('respects a consumer key guard, composition, modifiers, repeat, cancellation and explicit propagation', () => {
    const parent = vi.fn(), change = vi.fn();
    let guard = true, veto = true;
    render(<form onKeyDown={parent}><Autocomplete.Root name="city" defaultValue="Ber" escapeBehavior="clear-when-closed"
        onValueChange={(text, details) => {
            change(text);
            if (veto) details.cancel();
            else details.allowPropagation();
        }}>
        <Autocomplete.Input aria-label="City" onKeyDown={event => { if (guard) event.preventBaseUIHandler(); }}/>
    </Autocomplete.Root></form>);
    escape();
    guard = false;
    for (const extra of [{ repeat: true }, { altKey: true }, { isComposing: true }, { keyCode: 229 }]) {
        fireEvent.keyDown(field(), { key: 'Escape', ...extra });
    }
    fireEvent.compositionStart(field());
    escape();
    expect(change).not.toHaveBeenCalled();
    fireEvent.compositionEnd(field());
    parent.mockClear();
    escape();
    expect(field()).toHaveValue('Ber');
    expect(entries()).toEqual(['Ber']);
    expect(parent).not.toHaveBeenCalled();
    veto = false;
    escape();
    expect(entries()).toEqual(['']);
    expect(parent).toHaveBeenCalledTimes(1);
});

it('resolves typed provider, scope and instance policies while preserving local drafts', () => {
    const clear = componentSettings('autocomplete', 'root', Autocomplete.Root, { escapeBehavior: 'clear-when-closed' });
    const preserve = componentSettings('autocomplete', 'root', Autocomplete.Root, { escapeBehavior: 'preserve-text' });
    const locked = componentSettings('combobox', 'root', Combobox.Root, { readOnly: true });
    render(<FayeUIProvider settings={[clear, locked]}>
        <Autocomplete.Root defaultValue="A"><Autocomplete.Input aria-label="App"/></Autocomplete.Root>
        <ThemeScope settings={[preserve]}>
            <Autocomplete.Root defaultValue="B"><Autocomplete.Input aria-label="Scope"/></Autocomplete.Root>
            <Autocomplete.Root defaultValue="C" escapeBehavior="clear-when-closed"><Autocomplete.Input aria-label="Local"/></Autocomplete.Root>
            <Combobox.Root defaultValue="D"><Combobox.Input aria-label="Locked"/></Combobox.Root>
        </ThemeScope>
    </FayeUIProvider>);
    for (const name of ['App', 'Scope', 'Local', 'Locked']) escape(field(name));
    expect(field('App')).toHaveValue('');
    expect(field('Scope')).toHaveValue('B');
    expect(field('Local')).toHaveValue('');
    expect(field('Locked')).toHaveAttribute('readonly');
    // The same ownership rules apply to plain settings supplied without the typed helper.
    const merge = (root: Record<string, unknown>) => mergeComponentSettings({}, [{ component: 'combobox', parts: { root } }]);
    expect(merge({ inputValue: 'shared' }).combobox?.parts.root).toEqual({ inputValue: 'shared' });
    expect(() => merge({ inputRef: { current: null } })).toThrow('instance-owned');
});

it('restores uncontrolled picker defaults only after the live form accepts reset, even if refs change', async () => {
    let cancel = true;
    const attach = vi.fn();
    function Trip() {
        const [resets, setResets] = useState(0);
        const capture = (node: HTMLInputElement | null) => { attach(node); };
        return <>
            <Combobox.Root name="city" form="trip" defaultValue="Oslo" inputRef={capture} escapeBehavior="clear-when-closed">
                <Combobox.Input aria-label="City"/>
            </Combobox.Root>
            <Autocomplete.Root name="destination" form="trip" defaultValue="Lima" inputRef={capture} escapeBehavior="clear-when-closed">
                <Autocomplete.Input aria-label="Destination"/>
            </Autocomplete.Root>
            <form id="trip" onReset={event => {
                if (cancel) event.preventDefault();
                setResets(count => count + 1);
            }}><output>{resets}</output></form>
        </>;
    }
    render(<Trip/>);
    escape();
    escape(field('Destination'));
    const form = field().form!;
    const reset = async () => {
        act(() => form.reset());
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
    };
    await reset();
    expect([...new FormData(form).values()]).toEqual(['', '']);
    cancel = false;
    attach.mockClear();
    await reset();
    expect(attach).toHaveBeenCalledWith(null);
    expect(screen.getByRole('status')).toHaveTextContent('2');
    expect(field()).toHaveValue('Oslo');
    expect(field('Destination')).toHaveValue('Lima');
    expect([...new FormData(form).values()]).toEqual(['Oslo', 'Lima']);
});
