import { createStyleCollector, type StyleEntry } from './registry.js';
/** Precollect before first flush. Suspended dynamic rules need a framework-specific flush adapter. */
export function CollectedStyles({ entries, nonce }: {
    entries: readonly StyleEntry[];
    nonce?: string;
}) {
    const collector = createStyleCollector();
    for (const entry of entries)
        collector.add(entry);
    return <>{collector.entries().map(entry => <style key={entry.id} nonce={nonce} data-faye-ui-sheet={entry.id} data-faye-ui-order={entry.order}>{entry.css}</style>)}</>;
}
