import { assertIdentifier } from '@faye-ui/contracts';
export interface StyleEntry {
    readonly id: string;
    readonly css: string;
    readonly order: number;
}
/** Construct one collector per request. It never reads the document or shares mutable global state. */
export function createStyleCollector() {
    const entries = new Map<string, StyleEntry>();
    return {
        add(entry: StyleEntry) {
            assertIdentifier(entry.id, 'style.id');
            if (!Number.isFinite(entry.order))
                throw new Error('Style order must be finite');
            if (/<\/style/i.test(entry.css))
                throw new Error('Unsafe style text');
            const previous = entries.get(entry.id);
            if (previous && (previous.css !== entry.css || previous.order !== entry.order))
                throw new Error(`Conflicting style identity: ${entry.id}`);
            entries.set(entry.id, Object.freeze({ ...entry }));
        },
        entries: () => [...entries.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)),
    };
}
export interface StyleRegistry {
    retain(entry: StyleEntry): () => void;
    dispose(): void;
    inspect(): readonly StyleEntry[];
}
/** One registry per DOM container. Hydrated tags are adopted, not duplicated. */
export function createStyleRegistry(container: HTMLElement, nonce?: string): StyleRegistry {
    const records = new Map<string, {
        entry: StyleEntry;
        node: HTMLStyleElement;
        count: number;
        adopted: boolean;
    }>();
    let disposed = false;
    for (const node of container.querySelectorAll<HTMLStyleElement>(':scope > style[data-faye-sheet]')) {
        const entry = { id: node.dataset.fayeSheet!, css: node.textContent ?? '', order: Number(node.dataset.fayeOrder) };
        const validation = createStyleCollector();
        validation.add(entry);
        if (records.has(entry.id))
            throw new Error(`Duplicate hydrated sheet: ${entry.id}`);
        records.set(entry.id, { entry: Object.freeze(entry), node, count: 0, adopted: true });
    }
    const ordered = () => [...records.values()].sort((a, b) => a.entry.order - b.entry.order || a.entry.id.localeCompare(b.entry.id));
    return {
        retain(entry) {
            if (disposed)
                throw new Error('Style registry is disposed');
            const validation = createStyleCollector();
            validation.add(entry);
            const previous = records.get(entry.id);
            if (previous) {
                if (previous.entry.css !== entry.css || previous.entry.order !== entry.order)
                    throw new Error(`Conflicting style identity: ${entry.id}`);
                previous.count++;
            }
            else {
                const existing = [...container.querySelectorAll<HTMLStyleElement>('style[data-faye-sheet]')].find(n => n.dataset.fayeSheet === entry.id);
                if (existing && (existing.textContent !== entry.css || Number(existing.dataset.fayeOrder) !== entry.order))
                    throw new Error(`Hydrated style mismatch: ${entry.id}`);
                const node = existing ?? container.ownerDocument.createElement('style');
                node.dataset.fayeSheet = entry.id;
                node.dataset.fayeOrder = String(entry.order);
                if (nonce)
                    node.nonce = nonce;
                node.textContent = entry.css;
                records.set(entry.id, { entry: Object.freeze({ ...entry }), node, count: 1, adopted: !!existing });
                // Reordering only our registered nodes makes arrival order irrelevant.
                for (const item of ordered())
                    container.append(item.node);
            }
            let active = true;
            return () => {
                if (!active)
                    return;
                active = false;
                const record = records.get(entry.id);
                if (record && --record.count === 0) {
                    if (!record.adopted)
                        record.node.remove();
                    if (!record.adopted)
                        records.delete(entry.id);
                }
            };
        },
        inspect: () => ordered().map(r => r.entry),
        dispose() {
            for (const record of records.values())
                if (!record.adopted)
                    record.node.remove();
            records.clear();
            disposed = true;
        },
    };
}
