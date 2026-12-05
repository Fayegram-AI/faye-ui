'use client';
import { useMemo, useState, useId } from 'react';
import type { ThemeDefinition, Scheme, Density, TokenContract, TokenSet } from '@fayegram-ai/contracts';
import { parsePortable } from '@fayegram-ai/contracts';
import { defineTheme, resolveTheme, themeBindings, compileThemeCSS } from '@fayegram-ai/theme';
import { auditThemeContrast } from '@fayegram-ai/theme/audit';
import { semanticColorRoles, type SemanticColorRole } from '@fayegram-ai/theme/brand';
import { createPalette } from '@fayegram-ai/theme/color';
import { contract as defaultContract } from '@fayegram-ai/tokens/contract';
import { ThemeScope } from '@fayegram-ai/provider/provider';
import { Button } from '@fayegram-ai/controls/button';
import { Input } from '@fayegram-ai/controls/input';
import { NativeSelect } from '@fayegram-ai/controls/native-select';
import { TextField } from '@fayegram-ai/controls/text-field';
import { Surface } from '@fayegram-ai/core/surface';
import { Text, Heading } from '@fayegram-ai/core/text';
import { Stack, Inline, Grid } from '@fayegram-ai/layout/layout';
import { editThemeContext, resetContextToken, tokenDraft } from './theme-model.js';
import './editor.css';
export interface ThemeEditorProps {
    theme: ThemeDefinition;
    onChange: (theme: ThemeDefinition) => void;
    /** Supply the extended contract when editing extension-owned tokens. */
    schema?: TokenContract;
}
export function ThemeEditor({ theme, onChange, schema = defaultContract }: ThemeEditorProps) {
    const id = useId();
    const [scheme, setScheme] = useState<Scheme>('light');
    const [density, setDensity] = useState<Density>('comfortable');
    const [selectedAxes, setSelectedAxes] = useState<Record<string, string>>({});
    const [query, setQuery] = useState('');
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const [role, setRole] = useState<SemanticColorRole>('accent');
    const [source, setSource] = useState('');
    const [error, setError] = useState<string>();
    const [copied, setCopied] = useState(false);
    const axes = useMemo(() => Object.fromEntries(Object.entries(theme.axes ?? {}).map(([name, axis]) => [name, selectedAxes[name] && Object.hasOwn(axis.values, selectedAxes[name]) ? selectedAxes[name]! : axis.default])), [theme.axes, selectedAxes]);
    const context = useMemo(() => ({ scheme, density, axes }), [scheme, density, axes]);
    const resolved = useMemo(() => resolveTheme(theme, context, schema), [theme, context, schema]);
    const variables = useMemo(() => themeBindings(theme, context, schema), [theme, context, schema]);
    const audit = useMemo(() => auditThemeContrast(theme, { schema }), [theme, schema]);
    const entries = Object.entries(schema).filter(([name, spec]) => `${name} ${spec.type} ${spec.description}`.toLowerCase().includes(query.toLowerCase().trim()));
    const attempt = (operation: () => ThemeDefinition) => {
        try {
            onChange(operation());
            setError(undefined);
        }
        catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        }
    };
    const clearDrafts = () => setDrafts({});
    const rebuildPalette = () => attempt(() => {
        const values = resolved.values;
        const palette = createPalette(String(values[`color.${role}`]), String(values['color.surface']), 4.5, { textSurfaces: ['canvas', 'raised', 'subtle', 'hover', 'pressed'].map(name => String(values[`color.${name}`])) });
        const updates: Record<string, TokenSet[string]> = {};
        for (const [name, value] of Object.entries({ [role]: palette.main, [`${role}-hover`]: palette.hover, [`${role}-active`]: palette.active, [`${role}-soft`]: palette.soft, [`${role}-soft-hover`]: palette.softHover, [`${role}-soft-active`]: palette.softActive, [`${role}-text`]: palette.softText, [`on-${role}`]: palette.onMain }))
            updates[`color.${name}`] = { $type: 'color', $value: value };
        if (role === 'accent')
            updates['color.focus'] = { $type: 'color', $value: palette.softText };
        return editThemeContext(theme, updates, context, schema);
    });
    const exportTheme = async () => {
        const json = JSON.stringify(theme, null, 2);
        setSource(json);
        try {
            await navigator.clipboard.writeText(json);
            setCopied(true);
        }
        catch {
            setCopied(false);
        }
    };
    return <div className="faye-ui-theme-editor"><header><Heading level={2}>Theme studio</Heading><Text as="p" tone="muted">Every contract token is searchable. Apply writes a final condition for exactly this scheme, density, and axis selection. Changes to a seed do not automatically regenerate paired colors.</Text></header>
        <Grid columns={{ base: 1, lg: 2 }} gap="6"><Stack gap="5"><Inline wrap>
            <label className="faye-ui-editor-field">Scheme<NativeSelect aria-label="Preview scheme" value={scheme} onChange={event => { setScheme(event.target.value as Scheme); clearDrafts(); }}><option value="light">Light</option><option value="dark">Dark</option></NativeSelect></label>
            <label className="faye-ui-editor-field">Density<NativeSelect aria-label="Preview density" value={density} onChange={event => { setDensity(event.target.value as Density); clearDrafts(); }}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></NativeSelect></label>
            {Object.entries(theme.axes ?? {}).map(([name, axis]) => <label className="faye-ui-editor-field" key={name}>{name}<NativeSelect aria-label={`Preview axis ${name}`} value={axes[name]} onChange={event => { setSelectedAxes(previous => ({ ...previous, [name]: event.target.value })); clearDrafts(); }}>{Object.keys(axis.values).map(value => <option key={value}>{value}</option>)}</NativeSelect></label>)}
        </Inline><TextField dir="auto" label="Find a token" value={query} onChange={event => setQuery(event.target.value)} placeholder="color.warning, type.heading, duration…"/><Text dir="auto" size="sm">{`${entries.length} of ${Object.keys(schema).length} tokens`}</Text>
        <div className="faye-ui-token-table">{entries.map(([name, spec]) => <div className="faye-ui-token-row" key={name}><label htmlFor={`${id}-${name}`}><code dir="ltr">{name}</code><small>{spec.type} · {spec.description}</small></label><Input dir="ltr" size="sm" id={`${id}-${name}`} aria-label={name} value={drafts[name] ?? String(resolved.values[name])} onChange={event => setDrafts(previous => ({ ...previous, [name]: event.target.value }))}/><Inline wrap><Button size="sm" onClick={() => attempt(() => editThemeContext(theme, tokenDraft(name, drafts[name] ?? String(resolved.values[name]), schema), context, schema))}>Apply {name}</Button><Button size="sm" variant="ghost" onClick={() => { attempt(() => resetContextToken(theme, name, context, schema)); setDrafts(previous => { const next = { ...previous }; delete next[name]; return next; }); }}>Reset {name}</Button></Inline></div>)}</div>
        <Text size="sm" tone="muted">Use @token.name for references. Reset removes only this editor's current-context override. Source JSON exposes base tokens and all other rules.</Text>
        <Inline wrap align="end"><label className="faye-ui-editor-field">Palette<NativeSelect aria-label="Palette to rebuild" value={role} onChange={event => setRole(event.target.value as SemanticColorRole)}>{semanticColorRoles.map(value => <option key={value}>{value}</option>)}</NativeSelect></label><Button onClick={rebuildPalette}>Rebuild paired states</Button></Inline>
        <Text role="status" size="sm">Declared contrast: {audit.passed} passed, {audit.failed} failed, {audit.unresolved} unresolved. This is not a WCAG certification.</Text>
        <Inline wrap><Button onClick={exportTheme}>{copied ? 'Copied source' : 'Export JSON'}</Button><Button variant="ghost" onClick={() => setSource(compileThemeCSS(theme, schema))}>View compiled CSS</Button></Inline>
        </Stack><ThemeScope mode="isolate" themeId={theme.id} scheme={scheme} density={density} axes={axes} variables={variables}><Surface padding="lg"><Stack gap="5"><Text variant="overline" tone="muted">Live component preview</Text><Heading level={3} variant="heading-3">A quieter workspace</Heading><Text tone="muted">Color, spacing, sizing and motion share one vocabulary.</Text><TextField label="Workspace name" defaultValue="Northstar" description="Visible to everyone in your workspace."/>{semanticColorRoles.map(tone => <Inline key={tone} wrap><Button variant="solid" tone={tone}>{tone}</Button><Button variant="soft" tone={tone}>Soft {tone}</Button></Inline>)}</Stack></Surface></ThemeScope></Grid>
        <details className="faye-ui-theme-source"><summary>Source and import</summary><label htmlFor={`${id}-source`}>Portable theme JSON or compiled CSS output</label><textarea dir="ltr" id={`${id}-source`} value={source} onChange={event => setSource(event.target.value)} rows={12} spellCheck={false}/><Button onClick={() => { attempt(() => defineTheme(parsePortable(source) as unknown as ThemeDefinition, schema)); clearDrafts(); }}>Validate and import JSON</Button></details>{error && <p role="alert" className="faye-ui-editor-error">{error}</p>}
    </div>;
}
