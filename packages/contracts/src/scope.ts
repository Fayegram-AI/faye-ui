import { assertIdentifier, assertRecord, ContractError, type Scheme, type Density, type Direction } from './index.js';
export type AxisSelection = Readonly<Record<string, string>>;
/** Small server/client-safe DOM contract. Membership in a theme's choices is validated by the theme resolver. */
export function axisAttributes(axes: AxisSelection): Readonly<Record<string, string>> {
    assertRecord(axes, 'scope.axes');
    const attributes: Record<string, string> = {};
    for (const name of Object.keys(axes).sort()) {
        assertIdentifier(name, 'scope.axes');
        assertIdentifier(axes[name], `scope.axes.${name}`);
        if (name.includes('.') || axes[name]!.includes('.') || ['scheme', 'density', 'direction', 'theme'].includes(name))
            throw new ContractError('scope.axes', 'expected nonreserved flat axis names and values');
        attributes[`data-faye-axis-${name}`] = axes[name]!;
    }
    return Object.freeze(attributes);
}
export function themeScopeAttributes(options: {
    themeId: string;
    scheme: Scheme;
    density?: Density;
    direction?: Direction;
    axes?: AxisSelection;
    motion?: 'system' | 'reduced';
}) {
    assertIdentifier(options.themeId, 'scope.themeId');
    if (!['light', 'dark'].includes(options.scheme) || !['comfortable', 'compact'].includes(options.density ?? 'comfortable') || !['ltr', 'rtl'].includes(options.direction ?? 'ltr') || !['system', 'reduced'].includes(options.motion ?? 'system'))
        throw new ContractError('scope', 'unsupported environment value');
    return Object.freeze({ 'data-faye-theme': options.themeId, 'data-faye-scheme': options.scheme, 'data-faye-density': options.density ?? 'comfortable', dir: options.direction ?? 'ltr', ...(options.motion === 'reduced' ? { 'data-faye-motion': 'reduced' } : {}), ...axisAttributes(options.axes ?? {}) });
}
