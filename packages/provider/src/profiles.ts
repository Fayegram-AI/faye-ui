import { assertIdentifier, assertPortable, assertRecord, ContractError, deepFreeze, type ComponentProfile } from '@fayegram-ai/contracts';
/** Combine profiles by component. Later profiles supply the ID and override matching defaults.
 * Classes from every profile are kept. Pass an empty base map to start a separate scope.
 */
export function mergeComponentProfiles(base: Readonly<Record<string, ComponentProfile>>, entries: readonly ComponentProfile[]): Readonly<Record<string, ComponentProfile>> {
    const output: Record<string, ComponentProfile> = { ...base };
    for (const profile of entries) {
        assertPortable(profile);
        assertRecord(profile, 'profile');
        if (profile.schemaVersion !== 1 || Object.keys(profile).some(k => !['schemaVersion', 'id', 'component', 'classes', 'defaults'].includes(k)))
            throw new ContractError('profile', 'unsupported profile shape');
        assertIdentifier(profile.id, 'profile.id');
        assertIdentifier(profile.component, 'profile.component');
        assertRecord(profile.classes, 'profile.classes');
        assertRecord(profile.defaults, 'profile.defaults');
        for (const [part, className] of Object.entries(profile.classes)) {
            assertIdentifier(part, 'profile.part');
            if (part.includes('.') || typeof className !== 'string')
                throw new ContractError('profile.classes', 'expected flat part identifiers and class strings');
        }
        for (const [key, value] of Object.entries(profile.defaults)) {
            assertIdentifier(key, 'profile.defaults');
            if (key.includes('.') || (value !== null && !['string', 'number', 'boolean'].includes(typeof value)))
                throw new ContractError('profile.defaults', 'expected flat variant keys and primitive values');
        }
        const previous = output[profile.component];
        const classes = { ...previous?.classes };
        for (const [part, className] of Object.entries(profile.classes))
            classes[part] = [...new Set([classes[part] ?? '', className].join(' ').split(/\s+/).filter(Boolean))].join(' ');
        output[profile.component] = { ...profile, classes, defaults: { ...previous?.defaults, ...profile.defaults } };
    }
    // Do not freeze any caller-owned profile objects as a side effect.
    return deepFreeze(structuredClone(output));
}
/** Use the last defined value for each variant. Pass values validated against the component descriptor.
 */
export function mergeVariantValues(...sources: readonly (Readonly<Record<string, string | undefined>> | undefined)[]): Readonly<Record<string, string>> {
    const entries: [
        string,
        string
    ][] = [];
    for (const source of sources)
        for (const [name, value] of Object.entries(source ?? {}))
            if (value !== undefined)
                entries.push([name, value]);
    return Object.freeze(Object.fromEntries(entries));
}
