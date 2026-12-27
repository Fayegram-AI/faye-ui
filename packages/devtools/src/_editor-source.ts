'use client';
import { useId, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';

type Source = { text: string; action?: 'export' | 'view' };

function message(caught: unknown) {
    return caught instanceof Error ? caught.message : String(caught);
}

/** Validation belongs to the submitted draft. A failure in the application
 * callback is an operation error and must not mark a valid field as invalid. */
export function useEditorChange<T>(onChange: (next: T) => void, validate?: (next: T) => void) {
    const [error, setError] = useState<string>();
    function apply(create: () => T, report?: (error?: string) => void) {
        let next: T;
        setError(undefined);
        try {
            next = create();
            validate?.(next);
        } catch (caught) {
            (report ?? setError)(message(caught));
            return false;
        }
        report?.();
        try {
            onChange(next);
            return true;
        } catch (caught) {
            setError(message(caught));
            return false;
        }
    }
    return { apply, error };
}

/** A generated document starts at its first line. Manual edits, including
 * recovered input, retain the browser's selection and scroll position. */
export function useEditorSource() {
    const [source, setSource] = useState<Source>({ text: '' });
    const [error, report] = useState<string>();
    const errorId = useId();
    const ref = useRef<HTMLTextAreaElement>(null);
    useLayoutEffect(() => {
        const field = ref.current;
        if (!field || !source.action) return;
        const { activeElement, defaultView } = field.ownerDocument;
        field.scrollTop = field.scrollLeft = 0;
        if (source.action === 'view' || !defaultView || activeElement === field) {
            field.setSelectionRange(0, 0);
            if (source.action === 'view') field.focus();
            return;
        }
        // A click can restore the selection of a just-blurred textarea after
        // the handler finishes. Leave focus on Export and let that action
        // finish first. A new edit or export cancels this placement.
        const frame = defaultView.requestAnimationFrame(() => {
            if (field.ownerDocument.activeElement === activeElement) field.setSelectionRange(0, 0);
        });
        return () => defaultView.cancelAnimationFrame(frame);
    }, [source]);

    // Every replacement creates a new draft, even if it repeats older text.
    function replace(next: Source) {
        report(undefined);
        setSource(next);
        return next;
    }
    function generate(text: string, action: 'export' | 'view' = 'export') {
        return replace({ text, action });
    }
    const field = {
        ref, value: source.text,
        onChange: (event: ChangeEvent<HTMLTextAreaElement>) => { replace({ text: event.currentTarget.value }); },
        invalid: !!error,
        'aria-describedby': error ? errorId : undefined,
    };
    return { source, generate, field, validation: { error, errorId, report } };
}
