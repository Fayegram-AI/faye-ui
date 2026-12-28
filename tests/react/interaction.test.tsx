import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { componentSettings } from '@fayegram-ai/faye-ui/provider/configuration';
import { Slider } from '@fayegram-ai/faye-ui/controls/slider';
import { ScrollArea } from '@fayegram-ai/faye-ui/display/scroll-area';

it('provider, part settings and explicit options merge through nested scopes and portals', () => {
    const settings = [componentSettings('slider', 'root', Slider.Root, { interaction: { effects: { track: { type: 'expand', duration: 240 } } } })];
    render(<FayeUIProvider applyToDocument={false} interaction={{ variant: 'soft', level: 'enhanced' }} settings={settings}><Slider.Root data-testid="inherited"/><ThemeScope interaction={{ variant: 'classic' }}><Slider.Root data-testid="local" interaction={{ level: 'standard' }}/>{createPortal(<Slider.Root data-testid="portal"/>, document.body)}</ThemeScope><ThemeScope mode="isolate"><ScrollArea.Root data-testid="isolated"/></ThemeScope></FayeUIProvider>);
    expect(screen.getByTestId('inherited')).toHaveAttribute('data-faye-ui-interaction-variant', 'soft');
    expect(screen.getByTestId('inherited').style.getPropertyValue('--_interaction-duration')).toBe('240ms');
    expect(screen.getByTestId('local')).toHaveAttribute('data-faye-ui-interaction-level', 'standard');
    expect(screen.getByTestId('portal')).toHaveAttribute('data-faye-ui-interaction-variant', 'classic');
    expect(screen.getByTestId('portal')).toHaveAttribute('data-faye-ui-interaction-level', 'enhanced');
    expect(screen.getByTestId('isolated')).toHaveAttribute('data-faye-ui-interaction-variant', 'minimal');
    expect(screen.getByTestId('isolated')).toHaveAttribute('data-faye-ui-interaction-level', 'standard');
});
it('server markup contains resolved visuals without forwarding configuration or losing stateful styles', () => {
    const html = renderToString(<FayeUIProvider applyToDocument={false} interaction={{ variant: 'soft' }}><Slider.Root defaultValue={25} interaction={{ effects: { track: { type: 'expand', scale: 1.8 } } }} style={state => ({ color: state.disabled ? 'gray' : 'red' })}><Slider.Control><Slider.Track><Slider.Indicator/><Slider.Thumb aria-label="Level"/></Slider.Track></Slider.Control></Slider.Root></FayeUIProvider>);
    expect(html).toContain('data-faye-ui-interaction-variant="soft"');
    expect(html).toContain('clamp(1,1.8,2)'); expect(html).toContain('color:red');
    expect(html).not.toContain('interaction="'); expect(html).not.toContain('[object Object]');
});

it('continuous sliders reset through their current form owner without reporting a user change', async () => {
    const change = vi.fn();
    render(<FayeUIProvider applyToDocument={false}><form id="listening-settings" aria-label="Listening settings"/><Slider.Root form="listening-settings" name="volume" defaultValue={40} onValueChange={change}><Slider.Control><Slider.Track><Slider.Thumb aria-label="Resettable level"/></Slider.Track></Slider.Control></Slider.Root></FayeUIProvider>);
    const input = screen.getByRole('slider'); fireEvent.keyDown(input, { key: 'ArrowRight' }); expect(input).toHaveValue('41');
    const before = change.mock.calls.length; fireEvent.reset(screen.getByRole('form'));
    await waitFor(() => expect(input).toHaveValue('40')); expect(change).toHaveBeenCalledTimes(before);
    expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('volume')).toBe('40');
});
it('canceled resets and canceled edits preserve the current slider value', async () => {
    render(<FayeUIProvider applyToDocument={false}><form aria-label="Canceled settings" onReset={event => event.preventDefault()}><Slider.Root defaultValue={40} onValueChange={(value, details) => { if (value > 41) details.cancel(); }}><Slider.Control><Slider.Track><Slider.Thumb aria-label="Cancelable level"/></Slider.Track></Slider.Control></Slider.Root></form></FayeUIProvider>);
    const input = screen.getByRole('slider'); fireEvent.keyDown(input, { key: 'ArrowRight' }); expect(input).toHaveValue('41'); fireEvent.keyDown(input, { key: 'ArrowRight' }); expect(input).toHaveValue('41');
    fireEvent.reset(screen.getByRole('form')); await new Promise(resolve => setTimeout(resolve, 10)); expect(input).toHaveValue('41');
});
