import userEvent from '@testing-library/user-event';
import { StrictMode, type HTMLAttributes } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import type { ComponentProfile } from '@fayegram-ai/faye-ui/contracts';
import { FayeUIProvider, ThemeScope } from '@fayegram-ai/faye-ui/provider/provider';
import { styledPart } from '@fayegram-ai/faye-ui/provider/parts';
import { compileSheet } from '@fayegram-ai/faye-ui/styles';
import { buttonDescriptor } from '@fayegram-ai/faye-ui/controls/button.descriptor';
import { inputDescriptor } from '@fayegram-ai/faye-ui/controls/input.descriptor';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Input } from '@fayegram-ai/faye-ui/controls/input';
import { TextField } from '@fayegram-ai/faye-ui/controls/text-field';
import { NativeSelect } from '@fayegram-ai/faye-ui/controls/native-select';
import { Rating } from '@fayegram-ai/faye-ui/controls/rating';
import { Combobox } from '@fayegram-ai/faye-ui/controls/combobox';
import { Badge } from '@fayegram-ai/faye-ui/feedback/badge';
import { Alert } from '@fayegram-ai/faye-ui/feedback/alert';
import { Breadcrumbs } from '@fayegram-ai/faye-ui/navigation/breadcrumbs';
import { Presence } from '@fayegram-ai/faye-ui/motion/presence';
function profile(component: string, id: string, defaults: ComponentProfile['defaults'] = {}, parts = ['root']): ComponentProfile {
    return { schemaVersion: 1, id, component, defaults, classes: Object.fromEntries(parts.map(part => [part, `${id}-${part}`])) };
}
describe('component profiles and accessible defaults', () => {
    it('retains brand and local recipes while honoring local defaults', () => {
        render(<FayeUIProvider applyToDocument={false} profiles={[profile('button', 'brand', { size: 'sm' })]}>
            <ThemeScope profiles={[profile('button', 'local', { tone: 'accent' })]}><Button>Layered</Button></ThemeScope>
        </FayeUIProvider>);
        const button = screen.getByRole('button');
        expect(button).toHaveClass('brand-root', 'local-root');
        expect(button).toHaveAttribute('data-size', 'sm');
        expect(button).toHaveAttribute('data-tone', 'accent');
    });
    it('an isolated scope does not retain parent recipe classes', () => {
        render(<FayeUIProvider applyToDocument={false} profiles={[profile('button', 'brand')]}>
            <ThemeScope mode="isolate" profiles={[profile('button', 'local')]}><Button>Isolated</Button></ThemeScope>
        </FayeUIProvider>);
        expect(screen.getByRole('button')).toHaveClass('local-root');
        expect(screen.getByRole('button')).not.toHaveClass('brand-root');
    });
    it('propagates custom compiled axes onto actual button and input roots', () => {
        const profiles = [buttonDescriptor, inputDescriptor].map(descriptor => compileSheet({ schemaVersion: 1, id: `test.${descriptor.name}`, component: descriptor.name, defaults: { emphasis: 'quiet' }, rules: [] }, { ...descriptor, variants: { ...descriptor.variants, emphasis: ['quiet', 'strong'] } }).profile);
        render(<FayeUIProvider applyToDocument={false} profiles={profiles}><Button>Quiet</Button><Input aria-label="Entry"/></FayeUIProvider>);
        expect(screen.getByRole('button')).toHaveAttribute('data-emphasis', 'quiet');
        expect(screen.getByRole('textbox')).toHaveAttribute('data-emphasis', 'quiet');
    });
    it('undefined instance props do not erase styledPart library defaults', () => {
        function Primitive({ offset, ...props }: HTMLAttributes<HTMLDivElement> & {
            offset?: number;
        }) { return <div {...props} data-offset={offset}/>; }
        const Part = styledPart(Primitive, 'probe', 'root', { offset: 8 });
        render(<Part offset={undefined} data-testid="part"/>);
        expect(screen.getByTestId('part')).toHaveAttribute('data-offset', '8');
    });
    it('static components accept explicit profiles without a client provider', () => {
        const html = renderToString(<><NativeSelect profile={profile('native-select', 'select', { size: 'sm' })} aria-label="Choice"><option>A</option></NativeSelect><Badge profile={profile('badge', 'badge', { tone: 'accent' })}>New</Badge><Alert profile={profile('alert', 'notice', {}, ['root', 'title', 'description'])} title="Notice">Details</Alert><Breadcrumbs profile={profile('breadcrumbs', 'crumbs', {}, ['root', 'item', 'separator'])} items={[{ label: 'Home', href: '/' }, { label: 'Here' }]}/></>);
        for (const className of ['select-root', 'badge-root', 'notice-root', 'notice-title', 'notice-description', 'crumbs-root', 'crumbs-item', 'crumbs-separator'])
            expect(html).toContain(className);
        expect(html).toContain('data-size="sm"');
        expect(html).toContain('data-tone="accent"');
    });
    it('zero-valued React descriptions and errors retain accessible associations', () => {
        render(<TextField id="zero" label="Count" description={0} error={0}/>);
        expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'zero-description zero-error');
        expect(screen.getByRole('textbox')).toHaveAccessibleDescription('0 0');
        expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    });
    it('read-only ratings retain their native form value and reset association', async () => {
        const renderRating = (readOnly: boolean) => <form data-testid="form"><Rating label="Score" name="score" defaultValue={2} readOnly={readOnly}/></form>;
        const view = render(renderRating(false));
        await act(async () => { screen.getByRole('radio', { name: '4 of 5' }).click(); });
        view.rerender(renderRating(true));
        const form = screen.getByTestId('form') as HTMLFormElement;
        expect(new FormData(form).get('score')).toBe('4');
        await act(async () => { form.reset(); await new Promise(resolve => setTimeout(resolve, 0)); });
        expect(new FormData(form).get('score')).toBe('2');
    });
    it('does not replay an initial enter under StrictMode with appear=false', () => {
        render(<StrictMode><Presence present data-testid="presence">Visible</Presence></StrictMode>);
        expect(screen.getByTestId('presence')).toHaveAttribute('data-state', 'entered');
    });
    it('hidden kept-mounted content is marked hidden and inert', () => {
        render(<Presence present={false} keepMounted data-testid="presence">Hidden</Presence>);
        expect(screen.getByTestId('presence')).toHaveAttribute('hidden');
        expect(screen.getByTestId('presence')).toHaveAttribute('inert');
    });
});

it.each(['disabled', 'readOnly'] as const)('clears a rating preview when %s changes without losing its selected form value', async flag => {
    const preview = vi.fn(), user = userEvent.setup();
    const rating = (inactive: boolean) => <form data-testid="rating-state-form"><Rating label="Experience" name="rating" defaultValue={2} onPreviewChange={preview} {...{[flag]: inactive}}/></form>;
    const view = render(rating(false));
    await user.hover(screen.getByRole('radio', {name:'4 of 5'}).parentElement!);
    expect(preview).toHaveBeenLastCalledWith(4);
    view.rerender(rating(true));
    await waitFor(() => expect(preview).toHaveBeenLastCalledWith(null));
    expect(view.container.querySelectorAll('[data-preview]')).toHaveLength(0);
    view.rerender(rating(false));
    expect(view.container.querySelectorAll('[data-preview]')).toHaveLength(0);
    expect(new FormData(screen.getByTestId('rating-state-form') as HTMLFormElement).get('rating')).toBe('2');
});

it('combobox chip removal supplies accessible default artwork and returns focus to entry', async () => {
    render(<Combobox.Root multiple items={['Oslo']} defaultValue={['Oslo']}><Combobox.Chips><Combobox.Value>{(values: string[]) => values.map(value => <Combobox.Chip key={value}>{value}<Combobox.ChipRemove/></Combobox.Chip>)}</Combobox.Value><Combobox.Input aria-label="Offices"/></Combobox.Chips></Combobox.Root>);
    const remove = screen.getByRole('button');
    expect(remove).toHaveAccessibleName();
    expect(remove.querySelector('svg')).toHaveAttribute('data-icon', 'x');
    await userEvent.setup().click(remove);
    expect(screen.queryByText('Oslo')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', {name:'Offices'})).toHaveFocus();
});

it('combobox chip removal preserves an explicitly supplied text action name', () => {
    render(<Combobox.Root multiple items={['Oslo']} defaultValue={['Oslo']}><Combobox.Chips><Combobox.Value>{(values: string[]) => values.map(value => <Combobox.Chip key={value}>{value}<Combobox.ChipRemove>Discard Oslo</Combobox.ChipRemove></Combobox.Chip>)}</Combobox.Value><Combobox.Input aria-label="Office selection"/></Combobox.Chips></Combobox.Root>);
    expect(screen.getByRole('button',{name:'Discard Oslo'})).toBeInTheDocument();
});
