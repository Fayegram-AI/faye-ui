import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createPortal } from 'react-dom';
import { it, expect, vi } from 'vitest';
import { FayeUIProvider, ThemeScope, PortalTheme, useAccessibilityPreferences, useInputModality } from '@fayegram-ai/faye-ui/provider/provider';
import { createDocumentTheme } from '@fayegram-ai/faye-ui/provider/document-theme';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { InteractionHint } from '@fayegram-ai/faye-ui/overlays/interaction-hint';
import { AccessibilityPreferences, type AccessibilityPreferencesValue } from '@fayegram-ai/faye-ui/patterns/accessibility-preferences';
import { japaneseCatalog } from '@fayegram-ai/faye-ui/provider/locale-ja';

function Probe() { const value = useAccessibilityPreferences(); return <output data-testid="policy">{JSON.stringify(value)}</output>; }
it('inherits accessibility through isolated themes and portal hosts, while keeping focus root-owned', () => {
    render(<FayeUIProvider applyToDocument={false} accessibility={{ focus: 'always', hints: 'always', contrast: 'more' }}><ThemeScope mode="isolate"><Probe/>{createPortal(<PortalTheme><span data-testid="portal">Portal</span></PortalTheme>, document.body)}</ThemeScope><ThemeScope accessibility={{ focus: 'auto' }}><span data-testid="automatic"/></ThemeScope></FayeUIProvider>);
    expect(screen.getByTestId('policy')).toHaveTextContent('"focus":"always"');
    expect(screen.getByTestId('portal').closest('[data-faye-ui-focus]')).toHaveAttribute('data-faye-ui-focus', 'always');
    expect(screen.getByTestId('automatic').closest('[data-faye-ui-focus]')).toHaveAttribute('data-faye-ui-focus', 'always');
    expect(screen.getByTestId('automatic').closest('[data-faye-ui-hints]')).toHaveAttribute('data-faye-ui-hints', 'always');
});
it('updates the already-focused control and restores document attributes without touching host changes', async () => {
    const previous = document.documentElement.getAttribute('data-faye-ui-focus');
    const view = render(<FayeUIProvider accessibility={{ focus: 'always' }}><Button>Focused action</Button><FayeUIProvider accessibility={{ focus: 'auto' }}><ThemeScope accessibility={{ focus: 'auto' }}><Button>Automatic action</Button></ThemeScope></FayeUIProvider></FayeUIProvider>);
    const action = screen.getByRole('button', { name: 'Focused action' });
    act(() => action.focus());
    expect(action).toHaveAttribute('data-faye-ui-focus-ring');
    act(() => screen.getByRole('button', { name: 'Automatic action' }).focus());
    expect(action).not.toHaveAttribute('data-faye-ui-focus-ring');
    expect(screen.getByRole('button', { name: 'Automatic action' })).toHaveAttribute('data-faye-ui-focus-ring');
    act(() => action.focus());
    view.rerender(<FayeUIProvider accessibility={{ focus: 'auto' }}><Button>Focused action</Button></FayeUIProvider>);
    await waitFor(() => expect(action).not.toHaveAttribute('data-faye-ui-focus-ring'));
    view.unmount();
    expect(document.documentElement.getAttribute('data-faye-ui-focus')).toBe(previous);
    const node = document.createElement('div'), lease = createDocumentTheme(node);
    const scope = { themeId: 'faye-ui', density: 'comfortable', direction: 'ltr' } as const;
    lease.update({ ...scope, scheme: 'light', accessibility: { focus: 'always' } });
    expect(() => lease.update({ ...scope, scheme: 'dark', accessibility: { focus: 'never' } as never })).toThrow('Invalid accessibility.focus');
    expect(node).toHaveAttribute('data-faye-ui-scheme', 'light');
    node.setAttribute('data-faye-ui-focus', 'host'); lease.dispose();
    expect(node).toHaveAttribute('data-faye-ui-focus', 'host');
});
it('renders the same explicit scope on the server without browser globals', () => {
    const html = renderToString(<FayeUIProvider applyToDocument={false} accessibility={{ contrast: 'more' }}><ThemeScope><Button>Server action</Button></ThemeScope></FayeUIProvider>);
    expect(html).toContain('data-faye-ui-contrast="more"');
    expect(html).toContain('data-faye-ui-focus="auto"');
});
it('keeps controlled preferences independent, localizable, resettable and disabled', () => {
    const change = vi.fn();
    const value: AccessibilityPreferencesValue = { focus: 'always', hints: 'auto', contrast: 'more', motion: 'reduced' };
    const view = render(<AccessibilityPreferences value={value} onValueChange={change}/>);
    fireEvent.change(screen.getByLabelText('Interaction hints'), { target: { value: 'always' } });
    expect(change).toHaveBeenLastCalledWith({ ...value, hints: 'always' });
    fireEvent.click(screen.getByRole('button', { name: 'Reset accessibility settings' }));
    expect(change).toHaveBeenLastCalledWith({ focus: 'auto', hints: 'auto', contrast: 'system', motion: 'system' });
    view.rerender(<FayeUIProvider applyToDocument={false} locale="ja" catalogs={[japaneseCatalog]}><AccessibilityPreferences value={value} onValueChange={change} disabled/></FayeUIProvider>);
    expect(screen.getByLabelText('フォーカス表示')).toBeDisabled();
});
it('opens optional guidance for keyboard navigation and holds Escape dismissal until focus returns', async () => {
    render(<FayeUIProvider applyToDocument={false}><InteractionHint content="Keyboard instructions"><Button>Hint target</Button></InteractionHint><Button>Next target</Button></FayeUIProvider>);
    const action = screen.getByRole('button', { name: 'Hint target' });
    fireEvent.pointerDown(action); act(() => action.focus());
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Keyboard instructions');
    fireEvent.keyDown(action, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    fireEvent.keyDown(action, { key: 'ArrowRight' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Next target' }).focus());
    act(() => action.focus());
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeVisible());
});
it('explicit hints allow pointer focus and stop when the target becomes disabled', async () => {
    function Example() { const [disabled, setDisabled] = useState(false); return <FayeUIProvider applyToDocument={false} accessibility={{ hints: 'always' }}><InteractionHint content="Pointer instructions"><Button disabled={disabled}>Pointer target</Button></InteractionHint><button onClick={() => setDisabled(true)}>Disable target</button></FayeUIProvider>; }
    render(<Example/>);
    const action = screen.getByRole('button', { name: 'Pointer target' });
    fireEvent.pointerDown(action); act(() => action.focus());
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Pointer instructions');
    fireEvent.click(screen.getByRole('button', { name: 'Disable target' }));
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    expect(action).toBeDisabled();
});
it('remembers keyboard navigation before a hint is mounted', async () => {
    function Example() { const [shown, setShown] = useState(false); return <FayeUIProvider applyToDocument={false}><Button onClick={() => setShown(true)}>Show later guidance</Button>{shown && <InteractionHint content="Newly mounted instructions"><Button autoFocus>New target</Button></InteractionHint>}</FayeUIProvider>; }
    render(<Example/>);
    fireEvent.keyDown(document, { key: 'Tab' });
    fireEvent.click(screen.getByRole('button', { name: 'Show later guidance' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Newly mounted instructions');
});
it('distinguishes shortcut navigation from modified editing and pointer focus', () => {
    render(<FayeUIProvider>
        <input aria-label="Draft" onKeyDown={event => {
            if (event.key === 'Escape') screen.getByRole('button').focus();
            if (!event.ctrlKey) return;
            event.preventDefault();
            if (event.key === 'j') screen.getByRole('button').focus();
        }}/>
        <Button>Next section</Button>
    </FayeUIProvider>);
    const draft = screen.getByRole('textbox'), next = screen.getByRole('button');
    fireEvent.pointerDown(draft);
    act(() => draft.focus());
    fireEvent.keyDown(draft, { key: 'a', ctrlKey: true });
    expect(draft).not.toHaveAttribute('data-faye-ui-focus-ring');
    fireEvent.pointerDown(next);
    act(() => next.focus());
    expect(next).not.toHaveAttribute('data-faye-ui-focus-ring');
    act(() => draft.focus());
    fireEvent.keyDown(draft, { key: 'j', ctrlKey: true });
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute('data-faye-ui-focus-ring');
    expect(document.querySelectorAll('[data-faye-ui-focus-ring]')).toHaveLength(1);
    fireEvent.pointerDown(draft);
    act(() => draft.focus());
    fireEvent.keyDown(draft, { key: 'Escape' });
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute('data-faye-ui-focus-ring');
});
it('keeps focus presentation and input modality local to the owner document', () => {
    const frame = document.createElement('iframe'); document.body.append(frame);
    const owner = frame.contentDocument!;
    function InputProbe({ id }: { id: string }) { return <output data-testid={id}>{useInputModality()}</output>; }
    const view = render(<FayeUIProvider applyToDocument={false}><InputProbe id="main-input"/>{createPortal(<FayeUIProvider ownerDocument={owner} accessibility={{ focus: 'always' }}><InputProbe id="frame-input"/><Button>Frame action</Button></FayeUIProvider>, owner.body)}</FayeUIProvider>);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByTestId('main-input')).toHaveTextContent('keyboard');
    expect(owner.querySelector('[data-testid=frame-input]')).toHaveTextContent('unknown');
    const action = owner.querySelector('button')!;
    act(() => action.focus());
    expect(action).toHaveAttribute('data-faye-ui-focus-ring');
    fireEvent.pointerDown(owner.body);
    expect(owner.querySelector('[data-testid=frame-input]')).toHaveTextContent('pointer');
    expect(screen.getByTestId('main-input')).toHaveTextContent('keyboard');
    view.unmount();
    expect(owner.documentElement).not.toHaveAttribute('data-faye-ui-focus');
    frame.remove();
});
it('transports live system contrast changes and removes its subscription on disposal', () => {
    const frame = document.createElement('iframe'); document.body.append(frame);
    const owner = frame.contentDocument!, listeners = new Set<() => void>();
    const media = { matches: false, addEventListener: (_type: string, listener: () => void) => listeners.add(listener), removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener) };
    Object.defineProperty(owner.defaultView!, 'matchMedia', { configurable: true, value: (query: string) => query.includes('prefers-contrast') ? media : window.matchMedia(query) });
    const view = render(createPortal(<FayeUIProvider ownerDocument={owner}><ThemeScope><span data-testid="system-scope"/></ThemeScope>{createPortal(<PortalTheme><span data-testid="system-portal"/></PortalTheme>, owner.body)}</FayeUIProvider>, owner.body));
    expect(owner.documentElement).toHaveAttribute('data-faye-ui-system-contrast', 'normal');
    act(() => { media.matches = true; for (const listener of listeners) listener(); });
    for (const node of [owner.documentElement, owner.querySelector('[data-testid=system-scope]')!.parentElement!, owner.querySelector('[data-testid=system-portal]')!.parentElement!]) expect(node).toHaveAttribute('data-faye-ui-system-contrast', 'more');
    act(() => { media.matches = false; for (const listener of listeners) listener(); });
    expect(owner.documentElement).toHaveAttribute('data-faye-ui-system-contrast', 'normal');
    view.unmount(); expect(listeners.size).toBe(0);
    frame.remove();
});
it('moves composite descriptions with focus, preserves essential help and holds Escape dismissal within the composite', async () => {
    render(<FayeUIProvider applyToDocument={false}><p id="essential-help">Essential help</p><InteractionHint content="Composite instructions"><div><button aria-describedby="essential-help">First composite action</button><button>Second composite action</button></div></InteractionHint><Button>Outside action</Button></FayeUIProvider>);
    const first = screen.getByRole('button', { name: 'First composite action' }), second = screen.getByRole('button', { name: 'Second composite action' });
    fireEvent.keyDown(document, { key: 'Tab' }); act(() => first.focus());
    await screen.findByRole('tooltip');
    await waitFor(() => expect(first).toHaveAccessibleDescription('Essential help Composite instructions'));
    act(() => second.focus());
    await waitFor(() => expect(second).toHaveAccessibleDescription('Composite instructions'));
    expect(first).toHaveAccessibleDescription('Essential help');
    fireEvent.keyDown(second, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    act(() => first.focus());
    expect(screen.queryByRole('tooltip')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Outside action' }).focus()); act(() => first.focus());
    await waitFor(() => expect(screen.getByRole('tooltip')).toBeVisible());
});

it('combines independent activation reasons and follows a virtual option without leaving a second marker', async () => {
    const mediaListeners = new Set<() => void>();
    const original = window.matchMedia;
    const contrast = Object.assign(original('(forced-colors: active)'), {
        matches: false,
        addEventListener: (_: string, listener: () => void) => mediaListeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => mediaListeners.delete(listener)
    });
    window.matchMedia = query => query === contrast.media ? contrast : original(query);
    try {
        const view = render(<FayeUIProvider><input role="combobox" aria-label="City" aria-expanded="true" aria-controls="cities"/><div id="cities" role="listbox"><div id="oslo" role="option">Oslo</div></div></FayeUIProvider>);
        const input = screen.getByRole('combobox'), option = screen.getByRole('option');
        fireEvent.pointerDown(input); act(() => input.focus());
        expect(input).not.toHaveAttribute('data-faye-ui-focus-ring');
        act(() => { contrast.matches = true; for (const notify of mediaListeners) notify(); });
        expect(input).toHaveAttribute('data-faye-ui-focus-ring');
        fireEvent.keyDown(input, { key: 'ArrowDown' });
        input.setAttribute('aria-activedescendant', option.id);
        await waitFor(() => expect(option).toHaveAttribute('data-faye-ui-focus-ring'));
        expect(document.querySelectorAll('[data-faye-ui-focus-ring]')).toHaveLength(1);
        expect(input).toHaveFocus();
        act(() => { contrast.matches = false; for (const notify of mediaListeners) notify(); });
        expect(option).toHaveAttribute('data-faye-ui-focus-ring');
        fireEvent.pointerDown(input);
        expect(option).not.toHaveAttribute('data-faye-ui-focus-ring');
        view.unmount();
        expect(mediaListeners.size).toBe(0);
    } finally { window.matchMedia = original; }
});

it('synchronizes host settings and input transitions through nested opted-in frame documents', async () => {
    const outer = document.createElement('iframe');
    outer.setAttribute('data-faye-ui-focus-host', '');
    document.body.append(outer);
    const inner = outer.contentDocument!.createElement('iframe');
    inner.setAttribute('data-faye-ui-focus-host', '');
    outer.contentDocument!.body.append(inner);
    const child = inner.contentDocument!;
    function Host({ focus }: { focus: 'auto' | 'always' }) {
        return <FayeUIProvider accessibility={{ focus }}>
            <Button>Host action</Button>
            {createPortal(<FayeUIProvider ownerDocument={child}><Button>Nested action</Button></FayeUIProvider>, child.body)}
        </FayeUIProvider>;
    }
    const app = render(<Host focus="always"/>);
    const target = child.querySelector('button')!;
    await waitFor(() => expect(child.documentElement).toHaveAttribute('data-faye-ui-focus', 'always'));
    act(() => target.focus());
    expect(target).toHaveAttribute('data-faye-ui-focus-ring');
    app.rerender(<Host focus="auto"/>);
    await waitFor(() => expect(target).not.toHaveAttribute('data-faye-ui-focus-ring'));
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(target).toHaveAttribute('data-faye-ui-focus-ring');
    fireEvent.pointerDown(child.body);
    expect(target).not.toHaveAttribute('data-faye-ui-focus-ring');
    app.unmount();
    outer.remove();
});
