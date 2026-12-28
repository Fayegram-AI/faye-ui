import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { FayeUIProvider, ThemeScope, PortalTheme } from '@fayegram-ai/faye-ui/provider/provider';
import { styledPart } from '@fayegram-ai/faye-ui/provider/parts';
import { Text, Heading } from '@fayegram-ai/faye-ui/core/text';
const ProbeRoot = styledPart('div', 'button', 'root');
const ProbeLabel = styledPart('span', 'button', 'label');
it('strips the adapter variants prop and propagates values to nested parts', () => {
    render(<FayeUIProvider applyToDocument={false}><ProbeRoot data-testid="root" variants={{ tone: 'danger', size: 'lg' }}><ProbeLabel data-testid="label">Label</ProbeLabel></ProbeRoot></FayeUIProvider>);
    expect(screen.getByTestId('root')).not.toHaveAttribute('variants');
    expect(screen.getByTestId('root')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByTestId('label')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByTestId('label')).toHaveAttribute('data-size', 'lg');
});
it('transports named axes and reduced motion across the portal theme host', () => {
    render(<FayeUIProvider applyToDocument={false}><ThemeScope axes={{ contrast: 'high' }} motion="reduced"><PortalTheme><span data-testid="portal-content">Content</span></PortalTheme></ThemeScope></FayeUIProvider>);
    const host = screen.getByTestId('portal-content').closest('[data-faye-ui-axis-contrast]');
    expect(host).toHaveAttribute('data-faye-ui-axis-contrast', 'high');
    expect(host).toHaveAttribute('data-faye-ui-motion', 'reduced');
});
it('keeps typography visual roles independent of server-rendered semantic elements', () => {
    expect(renderToString(<Text as="p" variant="heading-1">Visual title</Text>)).toContain('<p');
    const html = renderToString(<Heading level={3} variant="display">Semantic h3</Heading>);
    expect(html).toContain('<h3');
    expect(html).toContain('data-variant="display"');
});
it('preserves ancestor part variants when descendants explicitly omit them', () => {
    render(<FayeUIProvider applyToDocument={false}><ProbeRoot variants={{ tone: 'danger', size: 'lg' }}><ProbeLabel variants={{ tone: undefined }}><ProbeLabel data-testid="nested-label">Nested label</ProbeLabel></ProbeLabel></ProbeRoot></FayeUIProvider>);
    expect(screen.getByTestId('nested-label')).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByTestId('nested-label')).toHaveAttribute('data-size', 'lg');
});
