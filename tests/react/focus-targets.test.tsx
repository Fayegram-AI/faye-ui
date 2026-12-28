import { createPortal } from 'react-dom';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider, ThemeScope, useAccessibilityPreferences } from '@fayegram-ai/faye-ui/provider/provider';

const marker = 'data-faye-ui-focus-ring';

it('moves the single cue as a virtual option mounts, hides, or is replaced', async () => {
    const view = render(<FayeUIProvider accessibility={{focus: 'always'}}>
        <input role="combobox" aria-expanded="true" aria-activedescendant="city" aria-controls="cities"/>
        <div role="listbox" id="cities"/>
    </FayeUIProvider>);
    const input = view.getByRole('combobox'), list = view.getByRole('listbox');
    act(() => input.focus());
    expect(input).toHaveAttribute(marker);
    const option = document.createElement('div');
    option.id = 'city';
    list.append(option);
    await waitFor(() => expect(option).toHaveAttribute(marker));
    fireEvent.pointerMove(document.body);
    option.hidden = true;
    await waitFor(() => expect(input).toHaveAttribute(marker));
    option.hidden = false;
    await waitFor(() => expect(option).toHaveAttribute(marker));
    option.remove();
    await waitFor(() => expect(input).toHaveAttribute(marker));
    expect(document.querySelectorAll('[' + marker + ']')).toHaveLength(1);
});

it('follows focus and proxy changes inside an open shadow root', async () => {
    const view = render(<FayeUIProvider accessibility={{focus: 'always'}}><div data-testid="host"/></FayeUIProvider>);
    const shadow = view.getByTestId('host').attachShadow({mode: 'open'});
    shadow.innerHTML = '<button>First</button><input data-faye-ui-focus-target="display"><span id="display"></span>';
    const first = shadow.querySelector('button')!, input = shadow.querySelector('input')!, proxy = shadow.querySelector('span')!;
    act(() => first.focus());
    expect(first).toHaveAttribute(marker);
    act(() => input.focus());
    await waitFor(() => expect(proxy).toHaveAttribute(marker));
    expect(first).not.toHaveAttribute(marker);
    input.removeAttribute('data-faye-ui-focus-target');
    await waitFor(() => expect(input).toHaveAttribute(marker));
    expect(shadow.querySelectorAll('[' + marker + ']')).toHaveLength(1);
});

it('keeps a separately mounted scope and its context in sync with the document owner', async () => {
    function ReadFocus() { return <output>{useAccessibilityPreferences().focus}</output>; }
    const owner = render(<FayeUIProvider accessibility={{focus: 'always'}}><span/></FayeUIProvider>);
    const view = render(<FayeUIProvider applyToDocument={false}><ThemeScope><ReadFocus/></ThemeScope></FayeUIProvider>);
    await waitFor(() => expect(view.getByRole('status')).toHaveTextContent('always'));
    owner.rerender(<FayeUIProvider accessibility={{focus: 'auto'}}><span/></FayeUIProvider>);
    await waitFor(() => expect(view.getByRole('status')).toHaveTextContent('auto'));
});

it('keeps one document manager alive when a separately bundled consumer unmounts', async () => {
    const first = await import('../../packages/provider/src/_focus-policy');
    vi.resetModules();
    const second = await import('../../packages/provider/src/_focus-policy');
    expect(first.connectFocusPolicy).not.toBe(second.connectFocusPolicy);
    const button = document.createElement('button');
    document.body.append(button);
    document.documentElement.setAttribute('data-faye-ui-focus', 'always');
    const releaseFirst = first.connectFocusPolicy(document);
    const releaseSecond = second.connectFocusPolicy(document);
    try {
        button.focus();
        expect(button).toHaveAttribute(marker);
        releaseFirst();
        expect(document.documentElement).toHaveAttribute('data-faye-ui-focus-managed');
        expect(button).toHaveAttribute(marker);
    } finally {
        releaseSecond();
        button.remove();
        document.documentElement.removeAttribute('data-faye-ui-focus');
    }
    expect(document.documentElement).not.toHaveAttribute('data-faye-ui-focus-managed');
});

it('reads the same focus preference from a standalone theme scope', async () => {
    const owner = render(<FayeUIProvider accessibility={{focus: 'always'}}><span/></FayeUIProvider>);
    const island = render(<ThemeScope><button>Scoped action</button></ThemeScope>);
    const button = island.getByRole('button');
    act(() => button.focus());
    expect(button).toHaveAttribute(marker);
    await waitFor(() => expect(button.parentElement).toHaveAttribute('data-faye-ui-focus', 'always'));
    owner.unmount();
    await waitFor(() => expect(button.parentElement).toHaveAttribute('data-faye-ui-focus', 'auto'));
});

it('inherits a scope-only host preference at an opted-in frame boundary', async () => {
    function Embed({focus}: {focus: 'always' | 'auto'}) {
        return <FayeUIProvider applyToDocument={false} accessibility={{focus}}>
            <ThemeScope>
                <iframe title="Embedded controls" data-faye-ui-focus-host=""/>
            </ThemeScope>
        </FayeUIProvider>;
    }
    const parent = render(<Embed focus="always"/>);
    const frame = parent.container.querySelector('iframe')!;
    const live = frame.contentDocument!;
    const embedded = render(createPortal(<FayeUIProvider ownerDocument={live}><button>Embedded</button></FayeUIProvider>, live.body));
    try {
        const button = live.querySelector('button')!;
        act(() => button.focus());
        await waitFor(() => expect(button).toHaveAttribute(marker));
        expect(live.documentElement).toHaveAttribute('data-faye-ui-focus', 'always');
        parent.rerender(<Embed focus="auto"/>);
        await waitFor(() => expect(button).not.toHaveAttribute(marker));
    } finally {
        embedded.unmount();
        parent.unmount();
    }
});

it('enforces document theme ownership across independent copies of the framework', async () => {
    const first = await import('../../packages/provider/src/document-theme');
    vi.resetModules();
    const second = await import('../../packages/provider/src/document-theme');
    expect(first.createDocumentTheme).not.toBe(second.createDocumentTheme);
    const element = document.createElement('section');
    const owner = first.createDocumentTheme(element);
    try {
        expect(() => second.createDocumentTheme(element)).toThrow(/already owns/);
    } finally {
        owner.dispose();
    }
    second.createDocumentTheme(element).dispose();
});

it('falls back from an inaccessible virtual option to its visible decorative proxy', async () => {
    const view = render(<FayeUIProvider accessibility={{focus: 'always'}}>
        <input aria-label="City" role="combobox" aria-expanded="true" aria-controls="cities"
            aria-activedescendant="paris" data-faye-ui-focus-target="city-frame"/>
        <span aria-hidden="true" id="city-frame" />
        <div role="listbox" id="cities"><div role="option" id="paris">Paris</div></div>
    </FayeUIProvider>);
    const field = view.getByRole('combobox'), option = view.getByRole('option'), list = view.getByRole('listbox');
    act(() => field.focus());
    expect(option).toHaveAttribute(marker);
    list.setAttribute('aria-hidden', 'true');
    await waitFor(() => expect(document.getElementById('city-frame')).toHaveAttribute(marker));
    expect(option).not.toHaveAttribute(marker);
    list.removeAttribute('aria-hidden');
    await waitFor(() => expect(option).toHaveAttribute(marker));
});

it('follows the rendered scope of a slotted control through changes in scope and slot assignment', async () => {
    const view = render(<FayeUIProvider applyToDocument={false}>
        <div data-testid="host"><button slot="managed">Slotted</button></div>
    </FayeUIProvider>);
    const host = view.getByTestId('host'), button = view.getByRole('button');
    const shadow = host.attachShadow({mode: 'open'});
    shadow.innerHTML = '<section data-faye-ui-focus="always"><slot name="managed"></slot></section><slot name="plain"></slot>';
    fireEvent.pointerDown(button);
    act(() => button.focus());
    expect(button).toHaveAttribute(marker);
    const scope = shadow.querySelector('section')!;
    scope.setAttribute('data-faye-ui-focus', 'auto');
    await waitFor(() => expect(button).not.toHaveAttribute(marker));
    scope.setAttribute('data-faye-ui-focus', 'always');
    await waitFor(() => expect(button).toHaveAttribute(marker));
    button.slot = 'plain';
    await waitFor(() => expect(button).not.toHaveAttribute(marker));
    button.slot = 'managed';
    await waitFor(() => expect(button).toHaveAttribute(marker));
});
