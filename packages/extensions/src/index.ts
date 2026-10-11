import { assertIdentifier, assertPortable, assertRecord, validateTokenContract, ContractError, deepFreeze, validateDescriptor, type ExtensionDescriptor, type TokenContract } from '@fayegram-ai/contracts';
/** Explicit registration input. Importing a module never mutates a global registry. */
export function defineExtension(extension: ExtensionDescriptor): ExtensionDescriptor {
    assertPortable(extension);
    assertRecord(extension, 'extension');
    if (Object.keys(extension).some(k => !['schemaVersion', 'name', 'version', 'contractVersion', 'components', 'tokens', 'styles'].includes(k)))
        throw new ContractError('extension', 'unknown property');
    if (!Array.isArray(extension.components) || !Array.isArray(extension.styles))
        throw new ContractError('extension', 'components and styles must be arrays');
    if (new Set(extension.styles).size !== extension.styles.length)
        throw new ContractError('extension.styles', 'duplicate asset');
    if (extension.tokens !== undefined)
        validateTokenContract(extension.tokens);
    assertIdentifier(extension.name, 'extension.name');
    if (extension.schemaVersion !== 1 || extension.contractVersion !== 1)
        throw new ContractError('extension', 'incompatible contract revision');
    if (!/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(extension.version))
        throw new ContractError('extension.version', 'expected semantic version');
    const names = new Set<string>();
    for (const component of extension.components) {
        validateDescriptor(component);
        if (!component.name.startsWith(`${extension.name}.`))
            throw new ContractError(component.name, 'extension component must be namespaced');
        if (names.has(component.name))
            throw new ContractError(component.name, 'duplicate component');
        names.add(component.name);
    }
    for (const name of Object.keys(extension.tokens ?? {}))
        if (!name.startsWith(`${extension.name}.`))
            throw new ContractError(name, 'extension token must be namespaced');
    for (const asset of extension.styles)
        if (!/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9./_-]*\.css$/.test(asset) || asset.includes('..'))
            throw new ContractError(asset, 'expected a package-local CSS asset');
    return deepFreeze(structuredClone(extension));
}
export function extendContract(core: TokenContract, ...extensions: ExtensionDescriptor[]): TokenContract {
    validateTokenContract(core);
    const result = { ...core };
    const names = new Set<string>();
    for (const extension of extensions) {
        defineExtension(extension);
        if (names.has(extension.name))
            throw new ContractError(extension.name, 'duplicate extension');
        names.add(extension.name);
        for (const [key, value] of Object.entries(extension.tokens ?? {})) {
            if (Object.hasOwn(result, key))
                throw new ContractError(key, 'token collision');
            result[key] = value;
        }
    }
    validateTokenContract(result);
    return deepFreeze(structuredClone(result));
}
