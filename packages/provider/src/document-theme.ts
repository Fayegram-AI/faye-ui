import { themeScopeAttributes, type AxisSelection } from '@fayegram-ai/contracts/scope';
import { assertRecord, type Scheme, type Density, type Direction } from '@fayegram-ai/contracts';
import type { AccessibilityOptions } from '@fayegram-ai/contracts/accessibility';
export interface DocumentThemeSnapshot {
    themeId: string;
    scheme: Scheme;
    density: Density;
    direction: Direction;
    axes?: AxisSelection;
    motion?: 'system' | 'reduced';
    accessibility?: AccessibilityOptions;
    systemContrast?: 'normal' | 'more';
    variables?: Readonly<Record<`--faye-ui-${string}`, string>>;
}
export interface DocumentThemeLease {
    update(snapshot: DocumentThemeSnapshot): void;
    dispose(): void;
}
// The element is shared even when independent application bundles load separate module copies.
const ownerKey = Symbol.for('faye-ui.document-theme-owner.v1');
type ThemeTarget = HTMLElement & { [ownerKey]?: boolean };
interface AttributeRecord {
    original: string | null;
    applied: string | null;
}
interface VariableValue {
    value: string;
    priority: string;
    present: boolean;
}
interface VariableRecord {
    original: VariableValue;
    applied: VariableValue;
}
const equal = (a: VariableValue, b: VariableValue) => a.value === b.value && a.priority === b.priority && a.present === b.present;
/** Apply a theme to a document element. Create one lease for each target element.
 * Dispose the lease to restore previous values while preserving changes made by your application after the last theme update.
 */
export function createDocumentTheme(target: HTMLElement): DocumentThemeLease {
    const element: ThemeTarget = target;
    if (element[ownerKey])
        throw new Error('A Faye UI document theme already owns this element');
    element[ownerKey] = true;
    const attributes = new Map<string, AttributeRecord>();
    const variables = new Map<string, VariableRecord>();
    const readVariable = (name: string): VariableValue => ({ value: target.style.getPropertyValue(name), priority: target.style.getPropertyPriority(name), present: Array.from(target.style).includes(name) });
    const writeAttribute = (name: string, value: string | null) => value === null ? target.removeAttribute(name) : target.setAttribute(name, value);
    const writeVariable = (name: string, value: VariableValue) => value.present ? target.style.setProperty(name, value.value || ' ', value.priority) : target.style.removeProperty(name);
    const restoreAttribute = (name: string, record: AttributeRecord) => {
        if (target.getAttribute(name) === record.applied)
            writeAttribute(name, record.original);
    };
    const restoreVariable = (name: string, record: VariableRecord) => {
        if (equal(readVariable(name), record.applied))
            writeVariable(name, record.original);
    };
    let disposed = false;
    return {
        update(snapshot) {
            if (disposed)
                throw new Error('Document theme lease is disposed');
            // Complete validation precedes any mutation, including removal of old axes.
            const next: Record<string, string | null> = { ...themeScopeAttributes(snapshot), 'data-faye-ui-motion': snapshot.motion === 'reduced' ? 'reduced' : null, 'data-faye-ui-system-contrast': snapshot.systemContrast ?? null };
            const incoming = snapshot.variables ?? {};
            assertRecord(incoming, 'scope.variables');
            for (const [name, value] of Object.entries(incoming)) {
                if (!/^--faye-ui-[a-z0-9-]+$/.test(name) || typeof value !== 'string')
                    throw new TypeError(`Invalid runtime theme variable: ${name}`);
            }
            // Axis omission means the theme's default, not an accidentally inherited old selection.
            for (const name of target.getAttributeNames())
                if (name.startsWith('data-faye-ui-axis-') && !(name in next))
                    next[name] = null;
            for (const name of attributes.keys())
                if (name.startsWith('data-faye-ui-axis-') && !(name in next))
                    next[name] = null;
            for (const [name, value] of Object.entries(next)) {
                let record = attributes.get(name);
                if (!record) {
                    record = { original: target.getAttribute(name), applied: null };
                    attributes.set(name, record);
                }
                if (target.getAttribute(name) !== value)
                    writeAttribute(name, value);
                record.applied = value;
            }
            for (const [name, record] of variables) {
                if (!Object.hasOwn(incoming, name)) {
                    restoreVariable(name, record);
                    variables.delete(name);
                }
            }
            for (const [name, value] of Object.entries(incoming)) {
                let record = variables.get(name);
                if (!record) {
                    const current = readVariable(name);
                    record = { original: current, applied: current };
                    variables.set(name, record);
                }
                const expected = { value, priority: '', present: value !== '' };
                if (!equal(readVariable(name), expected))
                    writeVariable(name, expected);
                record.applied = readVariable(name);
            }
        },
        dispose() {
            if (disposed)
                return;
            disposed = true;
            try {
                for (const [name, record] of attributes)
                    restoreAttribute(name, record);
                for (const [name, record] of variables)
                    restoreVariable(name, record);
            }
            finally {
                attributes.clear();
                variables.clear();
                delete element[ownerKey];
            }
        },
    };
}
