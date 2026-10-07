import { assertPortable, assertRecord, ContractError, validateDescriptor, type ComponentDescriptor } from './index.js';
/** Extend a descriptor without mutating the library contract. Axes merge by name; choices append uniquely. */
export function extendDescriptor(base: ComponentDescriptor, patch: {
    parts?: readonly string[];
    variants?: Readonly<Record<string, readonly string[]>>;
    states?: ComponentDescriptor['states'];
    defaults?: ComponentDescriptor['defaults'];
}): ComponentDescriptor {
    const checked = validateDescriptor(base);
    assertPortable(patch);
    assertRecord(patch, 'descriptor.patch');
    if (Object.keys(patch).some(key => !['parts', 'variants', 'states', 'defaults'].includes(key)))
        throw new ContractError('descriptor.patch', 'unknown field');
    if (patch.variants !== undefined)
        assertRecord(patch.variants, 'descriptor.patch.variants');
    if (patch.defaults !== undefined)
        assertRecord(patch.defaults, 'descriptor.patch.defaults');
    if (patch.parts !== undefined && !Array.isArray(patch.parts))
        throw new ContractError('descriptor.patch.parts', 'expected array');
    if (patch.states !== undefined && !Array.isArray(patch.states))
        throw new ContractError('descriptor.patch.states', 'expected array');
    const variants: Record<string, readonly string[]> = { ...checked.variants };
    for (const [name, choices] of Object.entries(patch.variants ?? {})) {
        if (!Array.isArray(choices) || !choices.length || new Set(choices).size !== choices.length)
            throw new ContractError(`descriptor.patch.variants.${name}`, 'expected nonempty unique choices');
        variants[name] = [...new Set([...(variants[name] ?? []), ...choices])];
    }
    return validateDescriptor({ schemaVersion: 1, name: checked.name, parts: [...new Set([...checked.parts, ...(patch.parts ?? [])])], variants, states: [...new Set([...(checked.states ?? []), ...(patch.states ?? [])])], defaults: { ...checked.defaults, ...patch.defaults } });
}
