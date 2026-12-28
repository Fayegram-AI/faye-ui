import { useState } from 'react';
import { it, expect, onTestFinished, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { Modal } from '@fayegram-ai/faye-ui/overlays/modal';
import { ComponentSheetEditor } from '@fayegram-ai/faye-ui/devtools/sheet-editor';
import { buttonDescriptor } from '@fayegram-ai/faye-ui/controls/button.descriptor';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import type { ComponentSheet, ThemeDefinition } from '@fayegram-ai/faye-ui/contracts';
import { ThemeEditor } from '@fayegram-ai/faye-ui/devtools/theme-editor';
import { defaultTheme } from '@fayegram-ai/faye-ui/tokens/default-theme';
import { contract } from '@fayegram-ai/faye-ui/tokens/contract';
const editorNames = ['color.surface','color.canvas','color.raised','color.subtle','color.hover','color.pressed','color.text','color.focus','color.on-accent',...['','-hover','-active','-soft','-soft-hover','-soft-active','-text'].map(s=>'color.accent'+s)];
const editorSchema = Object.fromEntries(editorNames.map(name=>[name,contract[name as keyof typeof contract]]));
const subset = (tokens: ThemeDefinition['tokens']) => Object.fromEntries(Object.entries(tokens).filter(([name])=>editorNames.includes(name)));
const editorTheme: ThemeDefinition = {schemaVersion:1,id:'editor.fixture',tokens:subset(defaultTheme.tokens),schemes:Object.fromEntries(Object.entries(defaultTheme.schemes??{}).map(([scheme,tokens])=>[scheme,subset(tokens)]))};
import { japaneseCatalog } from '@fayegram-ai/faye-ui/provider/locale-ja';
import { Pagination } from '@fayegram-ai/faye-ui/navigation/pagination';
it('catalogs update accessible defaults while explicit props keep precedence', () => {
    const catalogs = [{ schemaVersion: 1 as const, locale: 'fr', revision: 'test-1', messages: { closeDialog: 'Fermer la fenêtre' } }];
    const view = render(<FayeUIProvider locale="fr-CA" catalogs={catalogs} applyToDocument={false}><Modal open onOpenChange={() => {}} title="Title">Body</Modal></FayeUIProvider>);
    expect(screen.getByRole('button', { name: 'Fermer la fenêtre' })).toBeInTheDocument();
    view.rerender(<FayeUIProvider locale="fr" catalogs={catalogs} applyToDocument={false}><Modal open onOpenChange={() => {}} title="Title" closeLabel="Custom close">Body</Modal></FayeUIProvider>);
    expect(screen.getByRole('button', { name: 'Custom close' })).toBeInTheDocument();
});
it('Japanese catalog updates accessible pagination labels without resetting page state', () => {
    const view = render(<FayeUIProvider locale="en" applyToDocument={false}><Pagination page={3} count={5} onPageChange={() => {}}/></FayeUIProvider>);
    expect(screen.getByRole('button', {name:'Page 3'})).toHaveAttribute('aria-current','page');
    view.rerender(<FayeUIProvider locale="ja-JP" catalogs={[japaneseCatalog]} applyToDocument={false}><Pagination page={3} count={5} onPageChange={() => {}}/></FayeUIProvider>);
    expect(screen.getByRole('button', {name:'3ページ'})).toHaveAttribute('aria-current','page');
    expect(screen.getByRole('button', {name:'次のページ'})).toBeInTheDocument();
});
function renderThemeEditor(writeText: (text: string) => Promise<void>) {
    const previous = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    onTestFinished(() => {
        if (previous) Object.defineProperty(navigator, 'clipboard', previous);
        else Reflect.deleteProperty(navigator, 'clipboard');
    });
    function EditorExample() {
        const [theme, setTheme] = useState(editorTheme);
        return <FayeUIProvider applyToDocument={false}>
            <ThemeEditor theme={theme} onChange={setTheme} schema={editorSchema}/>
        </FayeUIProvider>;
    }
    render(<EditorExample/>);
}
it('theme editor applies aliases, resets context, rebuilds palettes and imports/exports despite clipboard denial', async () => {
    const copy = vi.fn().mockRejectedValue(new Error('clipboard denied'));
    renderThemeEditor(copy);
    fireEvent.change(screen.getByLabelText('Find a token'),{target:{value:'color.accent'}});
    fireEvent.change(screen.getByLabelText('color.accent',{exact:true}),{target:{value:'@color.text'}});
    fireEvent.click(screen.getByRole('button', { name: 'Apply color.accent' }));
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    const source = screen.getByLabelText('Portable theme JSON or compiled CSS output') as HTMLTextAreaElement;
    await screen.findByText(/Clipboard unavailable/);
    expect(copy).toHaveBeenCalledWith(source.value);
    expect(source.value).toContain('"$ref": "color.text"');
    fireEvent.click(screen.getByRole('button', { name: 'Reset color.accent' }));
    fireEvent.click(screen.getByRole('button',{name:'Rebuild paired states'}));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    expect(JSON.parse(source.value).conditions.some((c:{tokens:Record<string,unknown>})=>Object.hasOwn(c.tokens,'color.accent-hover'))).toBe(true);
    const draft = screen.getByLabelText('color.accent', { exact: true });
    fireEvent.change(draft, { target: { value: '#123456' } });
    fireEvent.change(source,{target:{value:'{"schemaVersion":99}'}});
    fireEvent.click(screen.getByRole('button',{name:'Validate and import JSON'}));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(source).toHaveAccessibleDescription(screen.getByRole('alert').textContent!);
    expect(source).toHaveAttribute('aria-invalid', 'true');
    expect(draft).toHaveValue('#123456');
    fireEvent.change(source,{target:{value:JSON.stringify({...editorTheme,id:'imported-example'})}});
    expect(screen.queryByRole('alert')).toBeNull();
    expect(source).not.toHaveAttribute('aria-invalid');
    expect(source).not.toHaveAttribute('aria-describedby');
    fireEvent.click(screen.getByRole('button',{name:'Validate and import JSON'}));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(draft).not.toHaveValue('#123456');
    expect(document.querySelector('[data-faye-ui-theme="imported-example"]')).toBeInTheDocument();
});
it('keeps rejected token drafts and rejected source independent across edits and exports', async () => {
    renderThemeEditor(async () => {});
    const source = screen.getByLabelText('Portable theme JSON or compiled CSS output');
    const token = screen.getByLabelText('color.accent', { exact: true });
    const submit = screen.getByRole('button', { name: 'Validate and import JSON' });
    fireEvent.change(token, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply color.accent' }));
    expect(token).toHaveAccessibleDescription(/a value is required/);
    fireEvent.change(source, { target: { value: '{invalid' } });
    fireEvent.click(submit);
    expect(source).toHaveAccessibleDescription(/invalid JSON/);
    expect(token).toHaveAttribute('aria-invalid', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    await screen.findByText('Theme JSON copied.');
    expect(source).not.toHaveAccessibleDescription();
    expect(token).toHaveAccessibleDescription(/a value is required/);
    fireEvent.change(source, { target: { value: '{invalid' } });
    fireEvent.click(submit);
    fireEvent.change(token, { target: { value: '#123456' } });
    expect(token).not.toHaveAccessibleDescription();
    expect(source).toHaveAccessibleDescription(/invalid JSON/);
    fireEvent.click(screen.getByRole('button', { name: 'View compiled CSS' }));
    expect(source).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).toBeNull();
});
it('ties clipboard feedback to the active theme and export, including repeated exports of the same JSON', async () => {
    const settle: Array<() => void> = [];
    renderThemeEditor(() => new Promise<void>(resolve => settle.push(resolve)));
    const button = screen.getByRole('button', { name: 'Export JSON' });
    fireEvent.click(button);
    fireEvent.click(button);
    await act(async () => { settle[0]!(); });
    expect(button).toHaveAccessibleDescription('Copying theme JSON…');
    await act(async () => { settle[1]!(); });
    expect(button).toHaveAccessibleDescription('Theme JSON copied.');
    fireEvent.change(screen.getByLabelText('color.accent', { exact: true }), { target: { value: '#123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply color.accent' }));
    expect(button).not.toHaveAccessibleDescription();
    fireEvent.click(button);
    fireEvent.click(screen.getByRole('button', { name: 'View compiled CSS' }));
    await act(async () => { settle[2]!(); });
    expect(button).not.toHaveAccessibleDescription();
    const output = screen.getByLabelText('Portable theme JSON or compiled CSS output') as HTMLTextAreaElement;
    expect(output).toHaveFocus();
    expect(output.value).toContain('--faye-ui-color-accent');
});
const presetColors = { backgroundColor: { token: 'color.accent' }, color: { token: 'color.on-accent' } };
it('sheet editor pairs preview colors, preserves defaults through export and rejects unsafe imports', () => {
    function EditorExample() { const [sheet, setSheet] = useState<ComponentSheet>({ schemaVersion: 1, id: 'example.sheet', component: 'button', rules: [] }); return <FayeUIProvider applyToDocument={false}><ComponentSheetEditor sheet={sheet} onChange={setSheet} descriptor={buttonDescriptor}><Button>Actual preview</Button></ComponentSheetEditor></FayeUIProvider>; }
    render(<EditorExample/>);
    fireEvent.change(screen.getByLabelText('Sheet default tone'), { target: { value: 'danger' } });
    expect(screen.getByRole('button', { name: 'Actual preview' })).toHaveAttribute('data-tone', 'danger');
    fireEvent.click(screen.getByRole('button', { name: 'Add root color rule' }));
    const css = () => screen.getByLabelText('Compiled sheet preview').querySelector('style')?.textContent;
    expect(css()).toContain('background-color:var(--faye-ui-color-accent)');
    expect(css()).toContain('color:var(--faye-ui-color-on-accent)');
    fireEvent.click(screen.getByRole('button', { name: 'Export sheet JSON' }));
    const exported = JSON.parse((screen.getByRole('textbox') as HTMLTextAreaElement).value);
    expect(exported.rules).toEqual([{ id: 'studio.rule0', part: 'root', declarations: presetColors }]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove rule studio.rule0' }));
    expect(css()).not.toContain('var(--faye-ui-color-on-accent)');
    expect(screen.getByRole('button', { name: 'Actual preview' })).toHaveAttribute('data-tone', 'danger');
    fireEvent.click(screen.getByRole('button', { name: 'Validate and import sheet' }));
    expect(css()).toContain('color:var(--faye-ui-color-on-accent)');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '{"schemaVersion":1,"id":"bad","component":"button","rules":[{"id":"x","part":"root","declarations":{"color":"red;position:fixed"}}]}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Validate and import sheet' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(screen.getByRole('alert').textContent!);
    fireEvent.click(screen.getByRole('button', { name: 'Export sheet JSON' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('textbox')).not.toHaveAccessibleDescription();
    expect(screen.getByRole('button', { name: 'Actual preview' })).toHaveAttribute('data-tone', 'danger');
});
it('keeps application errors separate from source validation', () => {
    const sheet: ComponentSheet = { schemaVersion: 1, id: 'example', component: 'button', rules: [] };
    render(<FayeUIProvider applyToDocument={false}>
        <ComponentSheetEditor descriptor={buttonDescriptor} sheet={sheet} onChange={() => { throw new Error('Unable to save'); }}/>
    </FayeUIProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Export sheet JSON' }));
    fireEvent.click(screen.getByRole('button', { name: 'Validate and import sheet' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to save');
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('textbox')).not.toHaveAccessibleDescription();
});
it('uses the declared part and leaves imported rules intact even when the preset is unavailable', () => {
    const descriptor = { schemaVersion: 1, name: 'example', parts: ['trigger', 'popup'] } as const;
    const sheet: ComponentSheet = { schemaVersion: 1, component: 'example', id: 'custom.sheet', rules: [] };
    const imported = { ...sheet, rules: [{ id: 'studio.rule0', part: 'trigger', declarations: { color: { token: 'color.accent' } } }] };
    const change = vi.fn();
    const editor = (value: ComponentSheet, schema: typeof editorSchema) =>
        <FayeUIProvider applyToDocument={false}>
            <ComponentSheetEditor sheet={value} descriptor={descriptor} schema={schema} onChange={change}/>
        </FayeUIProvider>;
    const view = render(editor(sheet, { 'color.accent': contract['color.accent'] }));
    const add = screen.getByRole('button', { name: 'Add trigger color rule' });
    expect(add).toBeDisabled();
    expect(add).toHaveAccessibleDescription(/color\.on-accent/);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: JSON.stringify(imported) } });
    fireEvent.click(screen.getByRole('button', { name: 'Validate and import sheet' }));
    expect(change).toHaveBeenCalledWith(imported);
    view.rerender(editor(imported, editorSchema));
    expect(add).toBeEnabled();
    fireEvent.click(add);
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({
        rules: [...imported.rules, { id: 'studio.rule1', part: 'trigger', declarations: presetColors }],
    }));
});
