import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import * as provider from '@fayegram-ai/faye-ui/provider/provider';
import * as context from '@fayegram-ai/faye-ui/provider/context';
function Reader() {
    const environment = context.useEnvironment(), scope = context.useVisualScope();
    const configured = context.useConfiguredProps('button', 'root', { title: undefined as string | undefined });
    return <output>{JSON.stringify({ locale: environment.locale, scheme: scope.scheme, density: scope.density, direction: scope.direction, title: configured.title })}</output>;
}
it('context-only and provider APIs share the same identity, provider settings and nested scope', () => {
    for (const name of ['useEnvironment', 'useVisualScope', 'useComponentStyle', 'useConfiguredProps', 'useAccessibilityPreferences', 'useInputModality', 'useInteractionVisuals'] as const)
        expect(context[name]).toBe(provider[name]);
    const { rerender } = render(<provider.FayeUIProvider applyToDocument={false} locale="ja" settings={[{ component: 'button', parts: { root: { title: 'Configured' } } }]}><provider.ThemeScope scheme="dark" density="compact" direction="rtl"><Reader /></provider.ThemeScope></provider.FayeUIProvider>);
    expect(JSON.parse(screen.getByRole('status').textContent!)).toEqual({ locale: 'ja', scheme: 'dark', density: 'compact', direction: 'rtl', title: 'Configured' });
    rerender(<provider.FayeUIProvider applyToDocument={false} locale="en" settings={[{ component: 'button', parts: { root: { title: 'Updated' } } }]}><provider.ThemeScope scheme="light" density="comfortable" direction="ltr"><Reader /></provider.ThemeScope></provider.FayeUIProvider>);
    expect(JSON.parse(screen.getByRole('status').textContent!)).toEqual({ locale: 'en', scheme: 'light', density: 'comfortable', direction: 'ltr', title: 'Updated' });
});
