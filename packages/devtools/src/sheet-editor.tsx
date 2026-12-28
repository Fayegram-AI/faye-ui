'use client';
import { useHydrated } from '@fayegram-ai/hooks/client-only';
import { useId, useMemo, type ReactNode } from 'react';
import { parsePortable, type ComponentSheet, type ComponentDescriptor, type TokenContract } from '@fayegram-ai/contracts';
import { contract } from '@fayegram-ai/tokens/contract';
import { compileSheet, defineSheet, extendSheet } from '@fayegram-ai/styles';
import { ThemeScope } from '@fayegram-ai/provider/provider';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import { NativeSelect } from '@fayegram-ai/controls/native-select';
import { Textarea } from '@fayegram-ai/controls/input';
import { Heading, Text } from '@fayegram-ai/core/text';
import './editor.css';
import { Button } from '@fayegram-ai/controls/button';
import { SheetInspector } from './inspector.js';
import { useEditorChange, useEditorSource } from './_editor-source.js';

// A variant can supply its own fill. Generate the matching foreground and
// background together so the preview and the exported rule stay in sync.
const accentPair = {
    backgroundColor: { token: 'color.accent' },
    color: { token: 'color.on-accent' },
} as const;

export interface ComponentSheetEditorProps {
    sheet: ComponentSheet;
    descriptor: ComponentDescriptor;
    onChange: (sheet: ComponentSheet) => void;
    schema?: TokenContract;
    children?: ReactNode;
}
/** Edit a component’s visual defaults and part rules, and preview the result. */
export function ComponentSheetEditor(input: ComponentSheetEditorProps) {
    const { sheet, descriptor, onChange, schema = contract, children } = useConfiguredProps('component-sheet-editor', 'root', input);
    const ready = useHydrated();
    const id = useId(), { nonce } = useEnvironment();
    const compiled = useMemo(() => compileSheet(sheet, descriptor, schema), [sheet, descriptor, schema]);
    const { source, generate, field, validation } = useEditorSource();
    const { apply, error } = useEditorChange(onChange, next => compileSheet(next, descriptor, schema));
    const target = descriptor.parts.includes('root') ? 'root' : descriptor.parts[0]!;
    const canAddAccent = Object.values(accentPair).every(({ token }) => schema[token]?.type === 'color');
    function addAccent() {
        let n = 0;
        while (sheet.rules.some(rule => rule.id === `studio.rule${n}`)) n++;
        apply(() => extendSheet(sheet, {
            rules: [{ id: `studio.rule${n}`, part: target, declarations: accentPair }],
        }));
    }
    return <section className="faye-ui-sheet-editor" aria-label="Component sheet studio">
        <Heading level={2} size="md">Component sheet studio</Heading>
        <Text as="p" tone="muted">Visual defaults and part/state rules are separate from theme tokens and behavioral settings.</Text>
        <fieldset disabled={!ready}><legend>Visual defaults</legend><div className="faye-ui-editor-defaults">{Object.entries(descriptor.variants ?? {}).map(([name, choices]) => <label className="faye-ui-editor-field" key={name}>{name}<NativeSelect aria-label={`Sheet default ${name}`} value={String(sheet.defaults?.[name] ?? '')} onChange={event => apply(() => extendSheet(sheet, event.target.value ? { defaults: { [name]: event.target.value } } : sheet.defaults && Object.hasOwn(sheet.defaults, name) ? { removeDefaults: [name] } : {}))}><option value="">Library default</option>{choices.map(choice => <option key={choice}>{choice}</option>)}</NativeSelect></label>)}</div></fieldset>
        <ul>{sheet.rules.map(rule => <li key={rule.id}><code dir="ltr">{rule.id}</code> · {rule.part}{rule.state ? ' / ' + rule.state : ''}<Button onClick={() => apply(() => extendSheet(sheet, { removeRules: [rule.id] }))}>Remove rule {rule.id}</Button></li>)}</ul>
        <Button disabled={canAddAccent ? undefined : true} aria-describedby={canAddAccent ? undefined : `${id}-accent`} onClick={addAccent}>
            Add {target} color rule
        </Button>
        {!canAddAccent && <Text as="p" tone="muted" id={`${id}-accent`}>The accent rule requires both color.accent and color.on-accent color tokens.</Text>}
        <div role="group" aria-label="Compiled sheet preview"><style nonce={nonce}>{compiled.css}</style><ThemeScope profiles={[compiled.profile]}>{children}</ThemeScope></div>
        <SheetInspector sheet={compiled}/>
        <Button onClick={() => generate(JSON.stringify(sheet, null, 2))}>Export sheet JSON</Button>
        <label htmlFor={id}>Component sheet JSON (parts, states, variants, responsive rules)</label>
        <Textarea {...field} dir="ltr" id={id} rows={10} spellCheck={false}/>
        {validation.error && <p role="alert" className="faye-ui-editor-error" id={validation.errorId}>{validation.error}</p>}
        <Button onClick={() => apply(() => defineSheet(parsePortable(source.text) as unknown as ComponentSheet), validation.report)}>
            Validate and import sheet
        </Button>
        {error && <p role="alert" className="faye-ui-editor-error">{error}</p>}
    </section>;
}
