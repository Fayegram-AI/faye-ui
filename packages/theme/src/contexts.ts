import { assertIdentifier, assertRecord, ContractError, type ThemeDefinition, type TokenSet, type Scheme, type Density } from '@fayegram-ai/contracts';
export interface ThemeContext {
    readonly scheme: Scheme;
    readonly density: Density;
    readonly axes: Readonly<Record<string, string>>;
}
export interface ThemeContextOptions {
    scheme?: Scheme;
    density?: Density;
    axes?: Readonly<Record<string, string>>;
}
/** Bound expansion before allocation. Applications needing more should split independent theme assets. */
export const MAX_THEME_CONTEXTS = 256;
export function validateAxes(definition: ThemeDefinition, validate: (tokens: TokenSet, path: string) => void): void {
    const axes = definition.axes;
    if (axes !== undefined)
        assertRecord(axes, 'theme.axes');
    let count = 4;
    for (const [name, axis] of Object.entries(axes ?? {})) {
        assertIdentifier(name, 'theme.axes');
        if (name.includes('.') || ['scheme', 'density', 'direction', 'theme'].includes(name))
            throw new ContractError(`theme.axes.${name}`, 'expected a nonreserved flat axis name');
        assertRecord(axis, `theme.axes.${name}`);
        if (Object.keys(axis).some(key => !['default', 'values'].includes(key)))
            throw new ContractError(`theme.axes.${name}`, 'unknown field');
        assertRecord(axis.values, `theme.axes.${name}.values`);
        const choices = Object.keys(axis.values);
        if (!choices.length || !Object.hasOwn(axis.values, axis.default))
            throw new ContractError(`theme.axes.${name}.default`, 'default must name a declared value');
        for (const [choice, set] of Object.entries(axis.values)) {
            assertIdentifier(choice, `theme.axes.${name}.values`);
            if (choice.includes('.'))
                throw new ContractError(`theme.axes.${name}.values`, 'expected a flat value');
            validate(set, `theme.axes.${name}.values.${choice}`);
        }
        count *= choices.length;
        if (count > MAX_THEME_CONTEXTS)
            throw new ContractError('theme.axes', `exceeds ${MAX_THEME_CONTEXTS} complete contexts; split theme assets`);
    }
    if (definition.conditions !== undefined && !Array.isArray(definition.conditions))
        throw new ContractError('theme.conditions', 'expected an array');
    const ids = new Set<string>();
    for (const [index, condition] of (definition.conditions ?? []).entries()) {
        const path = `theme.conditions[${index}]`;
        assertRecord(condition, path);
        assertIdentifier(condition.id, `${path}.id`);
        if (ids.has(condition.id))
            throw new ContractError(path, 'duplicate condition id');
        ids.add(condition.id);
        if (Object.keys(condition).some(key => !['id', 'when', 'tokens'].includes(key)))
            throw new ContractError(path, 'unknown field');
        assertRecord(condition.when, `${path}.when`);
        if (!Object.keys(condition.when).length || Object.keys(condition.when).some(key => !['scheme', 'density', 'axes'].includes(key)))
            throw new ContractError(`${path}.when`, 'expected scheme, density or axes conditions');
        if (condition.when.scheme !== undefined && (typeof condition.when.scheme !== 'string' || !['light', 'dark'].includes(condition.when.scheme)))
            throw new ContractError(path, 'unknown scheme');
        if (condition.when.density !== undefined && (typeof condition.when.density !== 'string' || !['comfortable', 'compact'].includes(condition.when.density)))
            throw new ContractError(path, 'unknown density');
        if (condition.when.axes !== undefined) {
            assertRecord(condition.when.axes, `${path}.when.axes`);
            if (!Object.keys(condition.when.axes).length)
                throw new ContractError(path, 'empty axis condition');
            for (const [name, value] of Object.entries(condition.when.axes))
                if (!axes || !Object.hasOwn(axes, name) || typeof value !== 'string' || !Object.hasOwn(axes[name]!.values, value))
                    throw new ContractError(path, 'unknown conditional axis/value');
        }
        validate(condition.tokens as TokenSet, `${path}.tokens`);
    }
}
/** Called after structural validation, never on arbitrary portable input. */
export function contextSelections(definition: ThemeDefinition): ThemeContext[] {
    let axes: Record<string, string>[] = [{}];
    for (const name of Object.keys(definition.axes ?? {}).sort()) {
        const choices = Object.keys(definition.axes![name]!.values).sort();
        axes = axes.flatMap(selection => choices.map(choice => ({ ...selection, [name]: choice })));
    }
    return (['light', 'dark'] as const).flatMap(scheme => (['comfortable', 'compact'] as const).flatMap(density => axes.map(selection => ({ scheme, density, axes: selection }))));
}
export function selectContext(definition: ThemeDefinition, options: ThemeContextOptions): ThemeContext {
    const scheme = options.scheme ?? 'light', density = options.density ?? 'comfortable';
    if (!['light', 'dark'].includes(scheme) || !['comfortable', 'compact'].includes(density))
        throw new ContractError('theme.options', 'unsupported axis value');
    if (options.axes !== undefined)
        assertRecord(options.axes, 'theme.options.axes');
    const axes: Record<string, string> = {};
    for (const name of Object.keys(options.axes ?? {}))
        if (!definition.axes || !Object.hasOwn(definition.axes, name))
            throw new ContractError('theme.options.axes', `unknown axis ${name}`);
    for (const name of Object.keys(definition.axes ?? {}).sort()) {
        const value = options.axes?.[name] ?? definition.axes![name]!.default;
        if (typeof value !== 'string' || !Object.hasOwn(definition.axes![name]!.values, value))
            throw new ContractError(`theme.options.axes.${name}`, 'unknown axis value');
        axes[name] = value;
    }
    return { scheme, density, axes };
}
/** Precedence: base, scheme, density, axes sorted by name, matching conditions in declaration order. */
export function contextualTokens(definition: ThemeDefinition, context: ThemeContext): TokenSet {
    const set = { ...definition.tokens, ...definition.schemes?.[context.scheme], ...definition.densities?.[context.density] };
    for (const name of Object.keys(context.axes).sort())
        Object.assign(set, definition.axes![name]!.values[context.axes[name]!]);
    for (const condition of definition.conditions ?? []) {
        const when = condition.when;
        if ((when.scheme !== undefined && when.scheme !== context.scheme) || (when.density !== undefined && when.density !== context.density) || Object.entries(when.axes ?? {}).some(([name, value]) => context.axes[name] !== value))
            continue;
        Object.assign(set, condition.tokens);
    }
    return set;
}
