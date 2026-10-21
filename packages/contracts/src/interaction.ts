/** Shared portable configuration. Additional variant names require matching CSS. */
export interface InteractionVariantOverrides {}
export type InteractionVariant = 'classic' | 'minimal' | 'soft' | Extract<keyof InteractionVariantOverrides, string>;
export type InteractionLevel = 'standard' | 'enhanced';
export type TrackInteractionEffect =
    | { readonly type: 'expand'; readonly scale?: number; readonly duration?: number }
    | { readonly type: 'highlight'; readonly duration?: number }
    | { readonly type: 'none' };
export interface InteractionOptions {
    readonly variant?: InteractionVariant;
    readonly level?: InteractionLevel;
    readonly effects?: { readonly track?: TrackInteractionEffect };
}

/** Merge declarations before resolving presets. A different effect drops incompatible options. */
export function mergeInteractionOptions(...sources: readonly (InteractionOptions | undefined)[]): InteractionOptions {
    let variant: InteractionVariant | undefined, level: InteractionLevel | undefined, track: TrackInteractionEffect | undefined;
    for (const source of sources) {
        if (source === undefined) continue;
        if (!source || typeof source !== 'object' || Array.isArray(source)) throw new TypeError('interaction must be a configuration object');
        if (source.variant !== undefined) variant = source.variant;
        if (source.level !== undefined) level = source.level;
        const next = source.effects?.track;
        if (next !== undefined) {
            const defined = Object.fromEntries(Object.entries(next).filter(([, value]) => value !== undefined)) as TrackInteractionEffect;
            track = track?.type === next.type ? { ...track, ...defined } : { ...defined };
        }
    }
    const result = { ...(variant !== undefined && { variant }), ...(level !== undefined && { level }), ...(track !== undefined && { effects: { track } }) };
    resolveInteractionOptions(result);
    return result;
}

export function resolveInteractionOptions(options: InteractionOptions = {}) {
    const variant = options.variant ?? 'minimal', level = options.level ?? 'standard';
    if (typeof variant !== 'string' || !/^[a-z][a-z0-9-]*$/.test(variant)) throw new TypeError('Invalid interaction variant');
    if (!['standard', 'enhanced'].includes(level)) throw new TypeError('Invalid interaction level');
    const track: TrackInteractionEffect = options.effects?.track ?? { type: variant === 'classic' ? 'none' : 'expand' };
    if (!['expand', 'highlight', 'none'].includes(track.type)) throw new TypeError('Invalid track interaction effect');
    const scale = track.type === 'expand' ? track.scale : undefined;
    const duration = track.type !== 'none' ? track.duration : undefined;
    if (scale !== undefined && (!Number.isFinite(scale) || scale < 1 || scale > 2)) throw new RangeError('Interaction scale must be between 1 and 2');
    if (duration !== undefined && (!Number.isFinite(duration) || duration < 0)) throw new RangeError('Interaction duration must be finite and nonnegative');
    return { variant, level, track: track.type, scale, duration, highlight: track.type === 'highlight' || track.type === 'expand' && variant === 'soft' } as const;
}
