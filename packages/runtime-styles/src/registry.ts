import { assertIdentifier, type CompiledSheet } from '@fayegram-ai/contracts';
/** Style identities include the component as well as the independently authored sheet. */
export function styleEntryForSheet(sheet: CompiledSheet, order = 0): StyleEntry {
    assertIdentifier(sheet.profile.id, 'sheet.profile.id');
    assertIdentifier(sheet.profile.component, 'sheet.profile.component');
    const component = sheet.profile.component;
    const entry = Object.freeze({ id: `faye-ui-sheet.${component.length}.${component}.${sheet.profile.id}`, css: sheet.css, order });
    const validation = createStyleCollector();
    validation.add(entry);
    return entry;
}
function assertStyleId(id: unknown): asserts id is string {
    if (typeof id !== 'string' || id.length > 240 || !/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/.test(id) || ['constructor', 'prototype'].includes(id))
        throw new Error('Expected an attribute-safe style identity of at most 240 characters');
}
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
            assertStyleId(entry.id);
            if (!Number.isFinite(entry.order))
                throw new Error('Style order must be finite');
            if (typeof entry.css !== 'string' || /<\/style/i.test(entry.css))
                throw new Error('Unsafe style text');
            const previous = entries.get(entry.id);
            if (previous && (previous.css !== entry.css || previous.order !== entry.order))
                throw new Error(`Conflicting style identity: ${entry.id}`);
            entries.set(entry.id, Object.freeze({ ...entry }));
        },
        entries: () => [...entries.values()].sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
    };
}
export interface StyleRegistry {
    retain(entry: StyleEntry): () => void;
    dispose(): void;
    inspect(): readonly StyleEntry[];
}
const registryOwners = new WeakSet<HTMLElement>();
/** One registry per DOM container. Hydrated tags are adopted, not duplicated. */
export function createStyleRegistry(container: HTMLElement, nonce?: string): StyleRegistry {
    if (registryOwners.has(container))
        throw new Error('A style registry already owns this container');
    const records = new Map<string, {
        entry: StyleEntry;
        node: HTMLStyleElement;
        count: number;
        adopted: boolean;
    }>();
    let disposed = false;
    for (const node of container.querySelectorAll<HTMLStyleElement>(':scope > style[data-faye-ui-sheet]')) {
        const entry = { id: node.dataset.fayeUiSheet!, css: node.textContent ?? '', order: Number(node.dataset.fayeUiOrder) };
        const validation = createStyleCollector();
        validation.add(entry);
        if (records.has(entry.id))
            throw new Error(`Duplicate hydrated sheet: ${entry.id}`);
        records.set(entry.id, { entry: Object.freeze(entry), node, count: 0, adopted: true });
    }
    registryOwners.add(container);
    const ordered = () => [...records.values()].sort((a, b) => a.entry.order - b.entry.order || (a.entry.id < b.entry.id ? -1 : a.entry.id > b.entry.id ? 1 : 0));
    for (const record of ordered())
        container.append(record.node);
    return {
        retain(entry) {
            if (disposed)
                throw new Error('Style registry is disposed');
            const validation = createStyleCollector();
            validation.add(entry);
            entry = validation.entries()[0]!;
            const id = entry.id;
            const previous = records.get(id);
            if (previous) {
                if (previous.entry.css !== entry.css || previous.entry.order !== entry.order)
                    throw new Error(`Conflicting style identity: ${entry.id}`);
                previous.count++;
            }
            else {
                const existing = [...container.querySelectorAll<HTMLStyleElement>(':scope > style[data-faye-ui-sheet]')].find(n => n.dataset.fayeUiSheet === entry.id);
                if (existing && (existing.textContent !== entry.css || Number(existing.dataset.fayeUiOrder) !== entry.order))
                    throw new Error(`Hydrated style mismatch: ${entry.id}`);
                const node = existing ?? container.ownerDocument.createElement('style');
                node.dataset.fayeUiSheet = entry.id;
                node.dataset.fayeUiOrder = String(entry.order);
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
                const record = records.get(id);
                if (record && --record.count === 0) {
                    if (!record.adopted)
                        record.node.remove();
                    if (!record.adopted)
                        records.delete(id);
                }
            };
        },
        inspect: () => ordered().map(r => r.entry),
        dispose() {
            if (disposed)
                return;
            for (const record of records.values())
                if (!record.adopted)
                    record.node.remove();
            records.clear();
            disposed = true;
            registryOwners.delete(container);
        },
    };
}
/** Streaming cannot retroactively reorder prior HTML. Reject late precedence regressions. */
export function createStreamingStyleCollector() {
    const collector = createStyleCollector(), flushed = new Set<string>();
    let last: StyleEntry | undefined;
    const compare = (a: StyleEntry, b: StyleEntry) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    return {
        add(entry: StyleEntry) {
            if (!flushed.has(entry.id) && last && compare(entry, last) < 0)
                throw new Error(`Late streaming stylesheet would change precedence: ${entry.id}. Precollect it or assign a later order.`);
            collector.add(entry);
        },
        flush(): readonly StyleEntry[] {
            const next = collector.entries().filter(entry => !flushed.has(entry.id));
            for (const entry of next)
                flushed.add(entry.id);
            if (next.length)
                last = next.at(-1);
            return next;
        },
        entries: collector.entries,
    };
}
export type StreamingStyleCollector = ReturnType<typeof createStreamingStyleCollector>;
/** Retain styles until a document registry is available. Call attach() to apply them.
 * Detaching or disposing also disposes the attached registry. If applying styles fails, the supplied registry is disposed.
 */
export function createDeferredStyleRegistry(): StyleRegistry & {
    attach(registry: StyleRegistry): () => void;
} {
    const records = new Map<string, {
        entry: StyleEntry;
        count: number;
        release?: () => void;
    }>();
    let attached: StyleRegistry | undefined, disposed = false, transitioning = false;
    const check = () => {
        if (disposed)
            throw new Error('Deferred registry is disposed');
        if (transitioning)
            throw new Error('Deferred registry cannot reenter an ownership transition');
    };
    const report = (errors: unknown[], message: string) => {
        if (errors.length === 1)
            throw errors[0];
        if (errors.length)
            throw new AggregateError(errors, message);
    };
    const cleanupAttachment = (registry: StyleRegistry, errors: unknown[]) => {
        // Clear ownership before invoking external callbacks. Cleanup cannot be replayed.
        attached = undefined;
        for (const row of records.values()) {
            const release = row.release;
            row.release = undefined;
            try {
                release?.();
            }
            catch (error) {
                errors.push(error);
            }
        }
        try {
            registry.dispose();
        }
        catch (error) {
            errors.push(error);
        }
    };
    return {
        retain(input) {
            check();
            const validator = createStyleCollector();
            validator.add(input);
            const entry = validator.entries()[0]!, id = entry.id;
            const found = records.get(id);
            if (found && (found.entry.css !== entry.css || found.entry.order !== entry.order))
                throw new Error(`Conflicting style identity: ${id}`);
            if (found)
                found.count++;
            else {
                transitioning = true;
                try {
                    const release = attached?.retain(entry);
                    records.set(id, { entry, count: 1, release });
                }
                finally {
                    transitioning = false;
                }
            }
            let retained = true;
            return () => {
                if (!retained || disposed)
                    return;
                if (transitioning)
                    throw new Error('Deferred registry cannot release during an ownership transition');
                retained = false;
                const row = records.get(id);
                if (row && --row.count === 0) {
                    records.delete(id);
                    const release = row.release;
                    row.release = undefined;
                    transitioning = true;
                    try {
                        release?.();
                    }
                    finally {
                        transitioning = false;
                    }
                }
            };
        },
        inspect: () => [...records.values()].map(row => row.entry).sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
        attach(registry) {
            check();
            if (attached)
                throw new Error('Deferred registry cannot attach twice');
            if (!registry || typeof registry.retain !== 'function' || typeof registry.dispose !== 'function')
                throw new TypeError('A valid style registry is required');
            transitioning = true;
            attached = registry;
            try {
                for (const row of records.values())
                    row.release = registry.retain(row.entry);
            }
            catch (error) {
                const errors = [error];
                cleanupAttachment(registry, errors);
                report(errors, 'Style attachment and rollback failed');
            }
            finally {
                transitioning = false;
            }
            let active = true;
            return () => {
                if (!active || disposed)
                    return;
                check();
                active = false;
                if (attached !== registry)
                    return;
                transitioning = true;
                const errors: unknown[] = [];
                try {
                    cleanupAttachment(registry, errors);
                }
                finally {
                    transitioning = false;
                }
                report(errors, 'Style attachment cleanup failed');
            };
        },
        dispose() {
            if (disposed)
                return;
            check();
            disposed = true;
            transitioning = true;
            const errors: unknown[] = [];
            try {
                if (attached)
                    cleanupAttachment(attached, errors);
            }
            finally {
                records.clear();
                transitioning = false;
            }
            report(errors, 'Deferred style disposal failed');
        },
    };
}
