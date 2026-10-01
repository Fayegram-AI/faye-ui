'use client';
import { useMemo, useState, useId } from 'react';
import type { ThemeDefinition, Scheme, Density } from '@faye-ui/contracts';
import { parsePortable } from '@faye-ui/contracts';
import { defineTheme, extendTheme, resolveTheme, themeVariables, contrastRatio, compileThemeCSS } from '@faye-ui/theme';
import { defaultTheme } from '@faye-ui/tokens';
import { ThemeScope } from '@faye-ui/provider/provider';
import { Button } from '@faye-ui/controls/button';
import { TextField } from '@faye-ui/controls/text-field';
import { Surface } from '@faye-ui/core/surface';
import { Text, Heading } from '@faye-ui/core/text';
import { Stack, Inline, Grid } from '@faye-ui/layout/layout';
import './editor.css';
export interface ThemeEditorProps {
    theme: ThemeDefinition;
    onChange: (theme: ThemeDefinition) => void;
}
const colors = ['color.canvas', 'color.surface', 'color.text', 'color.muted', 'color.accent', 'color.on-accent', 'color.border-strong'] as const;
export function ThemeEditor({ theme, onChange }: ThemeEditorProps) {
    const id = useId();
    const [scheme, setScheme] = useState<Scheme>('light');
    const [density, setDensity] = useState<Density>('comfortable');
    const [source, setSource] = useState('');
    const [error, setError] = useState<string>();
    const [copied, setCopied] = useState(false);
    const resolved = useMemo(() => resolveTheme(theme, { scheme, density }), [theme, scheme, density]);
    const variables = useMemo(() => themeVariables(resolved), [resolved]);
    const patch = (name: string, type: 'color' | 'length', value: string) => {
        try {
            const token = { [name]: { $type: type, $value: value } };
            const next = scheme === 'dark' ? extendTheme(theme, { schemes: { dark: token } }) : extendTheme(theme, { tokens: token });
            onChange(next);
            setError(undefined);
        }
        catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };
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
    const applySource = () => {
        try {
            const parsed = parsePortable(source);
            const next = defineTheme(parsed as unknown as ThemeDefinition);
            onChange(next);
            setError(undefined);
        }
        catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };
    const pairRatio = (a: string, b: string) => {
        try {
            return contrastRatio(String(resolved.values[a]), String(resolved.values[b])).toFixed(2) + ':1';
        }
        catch {
            return 'Not measured: non-hex color';
        }
    };
    return <div className="faye-theme-editor"><header><Heading level={2}>Theme studio</Heading><Text as="p" tone="muted">Edit the source contract. Preview the production tokens.</Text></header><Grid columns={{ base: 1, lg: 2 }} gap="6"><Stack gap="5"><Inline wrap><label htmlFor={`${id}-scheme`}>Preview scheme</label><select id={`${id}-scheme`} value={scheme} onChange={e => setScheme(e.target.value as Scheme)}><option value="light">Light</option><option value="dark">Dark</option></select><label htmlFor={`${id}-density`}>Density</label><select id={`${id}-density`} value={density} onChange={e => setDensity(e.target.value as Density)}><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></Inline><div className="faye-token-list">{colors.map(name => <label key={name}><span>{name}</span><input aria-label={name} type="color" value={String(resolved.values[name])} onChange={e => patch(name, 'color', e.target.value)}/><code>{String(resolved.values[name])}</code></label>)}</div><label className="faye-radius-control">Control radius<input type="range" min="0" max="16" step="1" value={String(resolved.values['radius.control']).endsWith('rem') ? parseFloat(String(resolved.values['radius.control'])) * 16 : parseFloat(String(resolved.values['radius.control']))} onChange={e => patch('radius.control', 'length', `${Number(e.target.value) / 16}rem`)}/></label><Text size="sm" tone="muted">Text / surface: {pairRatio('color.text', 'color.surface')} · Accent / label: {pairRatio('color.accent', 'color.on-accent')}</Text><Inline wrap><Button onClick={exportTheme}>{copied ? 'Copied source' : 'Export JSON'}</Button><Button variant="ghost" onClick={() => onChange(defaultTheme)}>Reset theme</Button><Button variant="ghost" onClick={() => setSource(compileThemeCSS(theme))}>View compiled CSS</Button></Inline></Stack><ThemeScope mode="isolate" scheme={scheme} density={density} variables={variables}><Surface padding="lg"><Stack gap="5"><div><Text size="xs" tone="muted">LIVE COMPONENT PREVIEW</Text><Heading level={3}>A quieter workspace</Heading></div><Text tone="muted">Color, spacing, sizing and motion share one vocabulary.</Text><TextField label="Workspace name" defaultValue="Northstar" description="Visible to everyone in your workspace."/><Inline wrap><Button variant="solid" tone="accent">Save changes</Button><Button>Cancel</Button><Button variant="ghost">Learn more</Button></Inline></Stack></Surface></ThemeScope></Grid><details className="faye-theme-source"><summary>Source and import</summary><label htmlFor={`${id}-source`}>Portable theme JSON or compiled CSS output</label><textarea id={`${id}-source`} value={source} onChange={e => setSource(e.target.value)} rows={12} spellCheck={false}/><Button onClick={applySource}>Validate and import JSON</Button></details>{error && <p role="alert" className="faye-editor-error">{error}</p>}</div>;
}
