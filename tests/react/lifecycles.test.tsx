import { StrictMode } from 'react';
import { it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { FayeUIProvider, useColorScheme } from '@fayegram-ai/faye-ui/provider/provider';
import { createPreferenceStore } from '@fayegram-ai/faye-ui/provider/preferences';
import { RuntimeStyleProvider, RuntimeSheet } from '@fayegram-ai/faye-ui/runtime-styles/react';
import { createStyleRegistry } from '@fayegram-ai/faye-ui/runtime-styles/registry';
import { ThemeScript } from '@fayegram-ai/faye-ui/integrations/react';
it('all preference consumers remain subscribed across a StrictMode effect replay', () => {
    const store = createPreferenceStore('light');
    function Scheme({ label }: {
        label: string;
    }) {
        const { scheme } = useColorScheme();
        return <output aria-label={label}>{scheme}</output>;
    }
    const view = render(<StrictMode><FayeUIProvider store={store} applyToDocument={false}><Scheme label="first"/><Scheme label="second"/></FayeUIProvider></StrictMode>);
    act(() => store.setPreference('dark'));
    expect(screen.getByLabelText('first')).toHaveTextContent('dark');
    expect(screen.getByLabelText('second')).toHaveTextContent('dark');
    view.unmount();
});
it('runtime stylesheet cleanup does not follow a mutated caller-owned identity', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const registry = createStyleRegistry(container);
    const entry = { id: 'first', css: '.sample{color:red}', order: 0 };
    const view = render(<RuntimeStyleProvider registry={registry}><RuntimeSheet entry={entry}/></RuntimeStyleProvider>);
    try {
        entry.id = 'second';
        entry.css = '.sample{color:blue}';
        view.rerender(<RuntimeStyleProvider registry={registry}><RuntimeSheet entry={entry}/></RuntimeStyleProvider>);
        expect(registry.inspect().map(item => item.id)).toEqual(['second']);
        expect(container.querySelector('[data-faye-ui-sheet="first"]')).toBeNull();
        view.unmount();
        expect(container.children).toHaveLength(0);
    }
    finally {
        view.unmount();
        registry.dispose();
        container.remove();
    }
});
it('ThemeScript renders server-safe scope options without leaking them as element attributes', () => {
    const html = renderToString(<ThemeScript serverScheme="dark" axes={{ contrast: 'high' }} motion="reduced" nonce="test-nonce"/>);
    expect(html).toContain('nonce="test-nonce"');
    expect(html).toContain('"serverScheme":"dark"');
    expect(html).toContain('"data-faye-ui-axis-contrast":"high"');
    expect(html).not.toContain(' axes=');
});
