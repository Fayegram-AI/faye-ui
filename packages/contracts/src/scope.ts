import { assertIdentifier, assertRecord, ContractError, type Scheme, type Density, type Direction } from './index.js';
import { accessibilityAttributes, type AccessibilityOptions } from './index.js';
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
        attributes[`data-faye-ui-axis-${name}`] = axes[name]!;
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
    accessibility?: AccessibilityOptions;
    systemContrast?: 'normal' | 'more';
}) {
    assertIdentifier(options.themeId, 'scope.themeId');
    if (!['light', 'dark'].includes(options.scheme) || !['comfortable', 'compact'].includes(options.density ?? 'comfortable') || !['ltr', 'rtl'].includes(options.direction ?? 'ltr') || !['system', 'reduced'].includes(options.motion ?? 'system'))
        throw new ContractError('scope', 'unsupported environment value');
    if (options.systemContrast !== undefined && !['normal', 'more'].includes(options.systemContrast)) throw new ContractError('scope.systemContrast', 'unsupported system contrast');
    return Object.freeze({ 'data-faye-ui-theme': options.themeId, 'data-faye-ui-scheme': options.scheme, 'data-faye-ui-density': options.density ?? 'comfortable', dir: options.direction ?? 'ltr', ...(options.motion === 'reduced' ? { 'data-faye-ui-motion': 'reduced' } : {}), ...(options.systemContrast !== undefined ? { 'data-faye-ui-system-contrast': options.systemContrast } : {}), ...accessibilityAttributes(options.accessibility), ...axisAttributes(options.axes ?? {}) });
}
