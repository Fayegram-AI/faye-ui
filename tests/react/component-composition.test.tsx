import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { TextField } from '@fayegram-ai/faye-ui/controls/text-field';
import { ControlLabel, FieldLayout } from '@fayegram-ai/faye-ui/controls/field-layout';
import { Checkbox } from '@fayegram-ai/faye-ui/controls/checkbox';
import { Radio } from '@fayegram-ai/faye-ui/controls/radio';
import { RadioGroup } from '@fayegram-ai/faye-ui/controls/radio-group';
import { CircularProgress } from '@fayegram-ai/faye-ui/feedback/circular-progress';
import { LinearProgress } from '@fayegram-ai/faye-ui/feedback/progress';
import { Spinner, Skeleton } from '@fayegram-ai/faye-ui/feedback/loading';
import { renderToString } from 'react-dom/server';
import { Button, ButtonGroup } from '@fayegram-ai/faye-ui/controls/button';
import { Chip } from '@fayegram-ai/faye-ui/controls/chip';
import { TextareaField } from '@fayegram-ai/faye-ui/controls/textarea-field';

it('selection labels keep names separate from hints and preserve native activation, submission and disabled state', async () => {
    const { container } = render(<form><span id="extra-choice-hint">Changes apply to this visit.</span>
        <ControlLabel label="Keep my draft" description="Retain unfinished plans." describedBy="extra-choice-hint">{attrs => <Checkbox.Root {...attrs} name="keep" value="yes"><Checkbox.Indicator/></Checkbox.Root>}</ControlLabel>
        <ControlLabel label="Unavailable choice" description="Try again later." disabled>{attrs => <Checkbox.Root {...attrs}/>}</ControlLabel>
        <RadioGroup name="pace" defaultValue="slow"><ControlLabel label="Slow" description="Time to pause.">{attrs => <Radio.Root {...attrs} value="slow"><Radio.Indicator/></Radio.Root>}</ControlLabel><ControlLabel label="Active" description="A longer trail.">{attrs => <Radio.Root {...attrs} value="active"><Radio.Indicator/></Radio.Root>}</ControlLabel></RadioGroup>
    </form>);
    const checkbox = screen.getByRole('checkbox', { name: 'Keep my draft' });
    expect(checkbox).toHaveAccessibleDescription('Changes apply to this visit. Retain unfinished plans.');
    await userEvent.click(screen.getByText('Keep my draft'));
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByText('A longer trail.'));
    expect(screen.getByRole('radio', { name: 'Active' })).toBeChecked();
    expect(Object.fromEntries(new FormData(container.querySelector('form')!))).toEqual({ keep: 'yes', pace: 'active' });
    await userEvent.click(screen.getByText('Unavailable choice'));
    expect(screen.getByRole('checkbox', { name: 'Unavailable choice' })).not.toBeChecked();
});

it('convenience fields apply shared part profiles/settings and preserve native relationships and refs', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(<FayeUIProvider applyToDocument={false}
        profiles={[{ schemaVersion: 1, id: 'editor-field', component: 'field', classes: { root: 'editor-root', label: 'editor-label', description: 'editor-hint', error: 'editor-error' }, defaults: { size: 'lg' } }]}
        settings={[{ component: 'field', parts: { label: { style: { letterSpacing: '2px' } }, description: { className: 'hint-setting' } } }]}>
        <p id="external-help">Shared help</p><form aria-label="Editor"><TextField ref={ref} id="title" label="Title" description={0} error="Required" aria-describedby="external-help title-description" name="title" defaultValue="Initial" required/></form>
    </FayeUIProvider>);
    const input = screen.getByRole('textbox', { name: 'Title' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('id', 'title');
    expect(input).toHaveAttribute('aria-describedby', 'external-help title-description title-error');
    expect(input).toHaveAccessibleDescription('Shared help 0 Required');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(container.querySelector('label')).toHaveClass('editor-label');
    expect(container.querySelector('label')).toHaveAttribute('data-size', 'lg');
    expect(container.querySelector('label')).toHaveStyle({ letterSpacing: '2px' });
    expect(container.querySelector('#title-description')).toHaveClass('editor-hint', 'hint-setting');
    expect(container.querySelector('#title-error')).toHaveClass('editor-error');
    const form = screen.getByRole('form') as HTMLFormElement;
    fireEvent.change(input, { target: { value: 'Edited' } });
    expect(new FormData(form).get('title')).toBe('Edited');
    form.reset();
    expect(input).toHaveValue('Initial');
});

it('multiline field refs and external form associations retain native reset and zero-valued hints', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<><form id="notes-owner" aria-label="Notes owner"/><TextareaField label="External notes" ref={ref} name="notes" form="notes-owner" description={0} defaultValue="Initial"/></>);
    const textarea = screen.getByRole('textbox', { name: 'External notes' });
    expect(ref.current).toBe(textarea);
    expect(textarea).toHaveAccessibleDescription('0');
    fireEvent.change(textarea, { target: { value: 'Changed' } });
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(new FormData(form).get('notes')).toBe('Changed');
    form.reset();
    expect(textarea).toHaveValue('Initial');
});

it('chip primary and remove controls work independently by keyboard and disabled links cannot navigate', async () => {
    const primary = vi.fn(), remove = vi.fn();
    const { container } = render(<><Chip selected={false} onClick={primary} onRemove={remove} removeLabel="Remove filter">Weekend</Chip><Chip>Passive</Chip><Chip href="/saved" disabled onClick={primary}>Unavailable</Chip></>);
    const action = screen.getByRole('button', { name: 'Weekend' });
    action.focus();
    await userEvent.keyboard('{Enter}');
    expect(primary).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Remove filter' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(remove).toHaveBeenCalledTimes(1);
    expect(primary).toHaveBeenCalledTimes(1);
    expect(container.querySelector('button button,button a,a button')).toBeNull();
    expect(screen.getByRole('link', { name: 'Unavailable' })).not.toHaveAttribute('href');
    expect(screen.getByText('Passive').closest('.faye-ui-chip')).not.toHaveAttribute('tabindex');
});

it('button group defaults override provider settings and explicit instances override the group', () => {
    render(<FayeUIProvider applyToDocument={false} settings={[{ component: 'button', parts: { root: { size: 'lg', tone: 'danger' } } }]}>
        <ButtonGroup size="sm" tone="accent" disabled><Button>Inherited</Button><Button size="md" tone="neutral" disabled={false}>Explicit</Button></ButtonGroup>
    </FayeUIProvider>);
    expect(screen.getByRole('button', { name: 'Inherited' })).toHaveAttribute('data-size', 'sm');
    expect(screen.getByRole('button', { name: 'Inherited' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Explicit' })).toHaveAttribute('data-size', 'md');
    expect(screen.getByRole('button', { name: 'Explicit' })).toHaveAttribute('data-tone', 'neutral');
    expect(screen.getByRole('button', { name: 'Explicit' })).toBeEnabled();
});

it('progress clamps finite ranges, keeps unknown values unknown and applies static part profiles', () => {
    render(<><CircularProgress label="Photos" value={500} min={10} max={110} profile={{ schemaVersion: 1, id: 'progress', component: 'circular-progress', classes: { indicator: 'custom-ring' }, defaults: { size: 'lg' } }}/><CircularProgress label="Unknown"/><LinearProgress aria-label="Buffer" value={40} bufferValue={10} mode="buffer"/></>);
    expect(screen.getByRole('progressbar', { name: 'Photos' })).toHaveAttribute('aria-valuenow', '110');
    expect(screen.getByRole('progressbar', { name: 'Photos' }).querySelector('.custom-ring')).toHaveAttribute('stroke-dashoffset', '0');
    expect(screen.getByRole('progressbar', { name: 'Unknown' })).not.toHaveAttribute('aria-valuenow');
    expect(screen.getByRole('progressbar', { name: 'Buffer' }).querySelector('.faye-ui-progress-buffer')).toHaveStyle({ width: '40%' });
    expect(() => renderToString(<CircularProgress max={0}/>)).toThrow(RangeError);
    expect(() => renderToString(<CircularProgress value={NaN}/>)).toThrow(RangeError);
});

it('loading primitives retain server rendering, profiles and explicit animation overrides', () => {
    const html = renderToString(<><Spinner profile={{ schemaVersion: 1, id: 'loader', component: 'spinner', classes: { root: 'brand-spinner' }, defaults: { size: 'lg' } }}/><Skeleton profile={{ schemaVersion: 1, id: 'placeholder', component: 'skeleton', classes: { root: 'brand-placeholder' }, defaults: { animation: 'wave', shape: 'circle' } }} animation="none"/></>);
    expect(html).toContain('brand-spinner');
    expect(html).toContain('data-size="lg"');
    expect(html).toContain('data-animation="none"');
    expect(html).toContain('data-shape="circle"');
});

it('field anatomy associates a native multiline control and propagates explicit variants over profile defaults', () => {
    render(<FayeUIProvider applyToDocument={false} profiles={[{ schemaVersion: 1, id: 'large', component: 'field', classes: {}, defaults: { size: 'lg' } }]}>
        <FieldLayout label="Notes" description="Optional details" variants={{ size: 'sm' }}>{attrs => <textarea {...attrs}/>}</FieldLayout>
    </FayeUIProvider>);
    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveAccessibleDescription('Optional details');
    expect(screen.getByText('Notes')).toHaveAttribute('data-size', 'sm');
});
