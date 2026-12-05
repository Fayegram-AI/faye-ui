'use client';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { parsePortable, type ComponentSheet, type ComponentDescriptor, type TokenContract } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { compileSheet, defineSheet, extendSheet } from '@fayegram-ai/styles';
import { ThemeScope } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
import { NativeSelect } from '@fayegram-ai/controls/native-select';
import { Textarea } from '@fayegram-ai/controls/input';
import { Heading, Text } from '@fayegram-ai/core/text';
import './editor.css';
import { Button } from '@fayegram-ai/controls/button';
import { SheetInspector } from './inspector.js';
export interface ComponentSheetEditorProps {
    sheet: ComponentSheet;
    descriptor: ComponentDescriptor;
    onChange: (sheet: ComponentSheet) => void;
    schema?: TokenContract;
    children?: ReactNode;
}
/** Edit a component’s visual defaults and part rules, and preview the result. */
export function ComponentSheetEditor({ sheet, descriptor, onChange, schema = contract, children }: ComponentSheetEditorProps) {
    const id = useId(), { nonce } = useEnvironment();
    const compiled = useMemo(() => compileSheet(sheet, descriptor, schema), [sheet, descriptor, schema]);
    const [source, setSource] = useState(''), [error, setError] = useState<string>();
    const apply = (operation: () => ComponentSheet) => {
        try { const next = operation(); compileSheet(next, descriptor, schema); onChange(next); setError(undefined); }
        catch (caught) { setError(caught instanceof Error ? caught.message : String(caught)); }
    };
    return <section className="faye-ui-sheet-editor" aria-label="Component sheet studio">
        <Heading level={2} size="md">Component sheet studio</Heading>
        <Text as="p" tone="muted">Visual defaults and part/state rules are separate from theme tokens and behavioral settings.</Text>
        <fieldset><legend>Visual defaults</legend><div className="faye-ui-editor-defaults">{Object.entries(descriptor.variants ?? {}).map(([name, choices]) => <label className="faye-ui-editor-field" key={name}>{name}<NativeSelect aria-label={`Sheet default ${name}`} value={String(sheet.defaults?.[name] ?? '')} onChange={event => apply(() => extendSheet(sheet, event.target.value ? { defaults: { [name]: event.target.value } } : sheet.defaults && Object.hasOwn(sheet.defaults, name) ? { removeDefaults: [name] } : {}))}><option value="">Library default</option>{choices.map(choice => <option key={choice}>{choice}</option>)}</NativeSelect></label>)}</div></fieldset>
        <ul>{sheet.rules.map(rule => <li key={rule.id}><code dir="ltr">{rule.id}</code> · {rule.part}{rule.state ? ' / ' + rule.state : ''}<Button onClick={() => apply(() => extendSheet(sheet, { removeRules: [rule.id] }))}>Remove rule {rule.id}</Button></li>)}</ul>
        <Button onClick={() => { let n = 0; while (sheet.rules.some(rule => rule.id === `studio.rule${n}`)) n++; apply(() => extendSheet(sheet, { rules: [{ id: `studio.rule${n}`, part: descriptor.parts[0]!, declarations: { color: { token: 'color.accent' } } }] })); }}>Add root color rule</Button>
        <div role="group" aria-label="Compiled sheet preview"><style nonce={nonce}>{compiled.css}</style><ThemeScope profiles={[compiled.profile]}>{children}</ThemeScope></div>
        <SheetInspector sheet={compiled}/>
        <Button onClick={() => setSource(JSON.stringify(sheet, null, 2))}>Export sheet JSON</Button>
        <label htmlFor={id}>Component sheet JSON (parts, states, variants, responsive rules)</label><Textarea dir="ltr" id={id} value={source} onChange={event => setSource(event.target.value)} rows={10} spellCheck={false}/>
        <Button onClick={() => apply(() => defineSheet(parsePortable(source) as unknown as ComponentSheet))}>Validate and import sheet</Button>
        {error && <p role="alert">{error}</p>}
    </section>;
}
