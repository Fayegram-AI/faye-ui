import type { ComponentProfile } from '@faye-ui/contracts';
/** Pure, server-safe profile application. Consume the returned attributes on the actual styled part. */
export function profilePart(profile: ComponentProfile | undefined, component: string, part = 'root', instance: Readonly<Record<string, string | undefined>> = {}) {
    if (profile && profile.component !== component)
        throw new Error(`Profile ${profile.id} is for ${profile.component}, not ${component}`);
    const variants: Record<string, string> = {};
    for (const [key, value] of Object.entries(profile?.defaults ?? {}))
        if (typeof value === 'string')
            variants[key] = value;
    for (const [key, value] of Object.entries(instance))
        if (value !== undefined)
            variants[key] = value;
    return { className: profile?.classes[part], variants, attributes: Object.fromEntries(Object.entries(variants).map(([key, value]) => [`data-${key}`, value])) };
}
