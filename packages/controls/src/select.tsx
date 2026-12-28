'use client';
import { Select as Base } from '@base-ui/react/select';
import { configuredPart, styledBackdrop, styledPart } from '@fayegram-ai/provider/parts';
import { useCallback, useEffect, useRef, type ComponentProps, type HTMLAttributes, type Ref } from 'react';
import { useControllableState, useMediaQuery } from '@fayegram-ai/hooks';
import type { VisualVariant } from '@fayegram-ai/contracts/visual-variants';
import { NativeSelect } from './native-select.js';
import { useThemedPortalProps } from '@fayegram-ai/provider/provider';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import './select.css';
import { DropdownIndicator, CheckIndicator } from './_indicators.js';
import { pickerPositioning } from './_picker-positioning.js';
const positioning = pickerPositioning(Base.Positioner, Base.Arrow, 'select');
function Portal(props: ComponentProps<typeof Base.Portal>) {
    return <Base.Portal {...useThemedPortalProps(props)}/>;
}
function scrollArrow(Part: typeof Base.ScrollDownArrow, direction: -1 | 1) {
    return function ScrollArrow({onMouseMove, onMouseLeave, ...props}: ComponentProps<typeof Part>) {
        const previous = useRef<{x:number;y:number} | null>(null);
        const cancel = useRef<(() => void) | null>(null);
        useEffect(() => () => cancel.current?.(), []);
        return <Part {...props} onMouseMove={event => {
            onMouseMove?.(event);
            if (event.baseUIHandlerPrevented) return;
            const last = previous.current;
            previous.current = {x:event.clientX,y:event.clientY};
            // Some WebKit hosts report zero movementX/Y for moving pointers.
            // Keep Base UI's normal path; use coordinate changes only for that case.
            if (event.movementX || event.movementY) { cancel.current?.(); return; }
            if (!last || (last.x === event.clientX && last.y === event.clientY) || cancel.current) return;
            const arrow = event.currentTarget;
            const popup = arrow.closest<HTMLElement>('.faye-ui-select-popup');
            const list = popup?.querySelector<HTMLElement>('.faye-ui-select-list') ?? popup;
            const view = arrow.ownerDocument.defaultView;
            if (!list || !view) return;
            const stop = () => { view.clearInterval(timer); cancel.current = null; };
            const timer = view.setInterval(() => {
                if (!arrow.isConnected || !arrow.getClientRects().length) { stop(); return; }
                const before = list.scrollTop;
                const item = list.querySelector<HTMLElement>('[role=option]');
                list.scrollTop += direction * (item?.offsetHeight || arrow.offsetHeight);
                if (list.scrollTop === before) stop();
            }, 40);
            cancel.current = stop;
        }} onMouseLeave={event => { cancel.current?.(); previous.current = null; onMouseLeave?.(event); }}/>;
    };
}
const ScrollUpArrow = scrollArrow(Base.ScrollUpArrow, -1);
const ScrollDownArrow = scrollArrow(Base.ScrollDownArrow, 1);
export const Select = {
    Root: configuredPart(Base.Root, 'select', 'root', { modal: false, highlightItemOnHover: false }),
    List: styledPart(Base.List, 'select', 'list'),
    Trigger: styledPart(Base.Trigger, 'select', 'trigger'),
    Value: styledPart(Base.Value, 'select', 'value'),
    Icon: styledPart(Base.Icon, 'select', 'icon', { children: <DropdownIndicator/> }),
    Backdrop: styledBackdrop(Base.Backdrop, 'select'),
    Positioner: styledPart(positioning.Positioner, 'select', 'positioner', { positionMethod: 'fixed', align: 'start', alignItemWithTrigger: false }),
    Arrow: styledPart(positioning.Arrow, 'select', 'arrow'),
    Popup: styledPart(Base.Popup, 'select', 'popup'),
    Item: styledPart(Base.Item, 'select', 'item'),
    ItemText: styledPart(Base.ItemText, 'select', 'item-text'),
    ItemIndicator: styledPart(Base.ItemIndicator, 'select', 'item-indicator', { children: <CheckIndicator/> }),
    Group: styledPart(Base.Group, 'select', 'group'),
    GroupLabel: styledPart(Base.GroupLabel, 'select', 'group-label'),
    ScrollUpArrow: styledPart(ScrollUpArrow, 'select', 'scroll-up-arrow', { children: <DropdownIndicator style={{transform:'rotate(180deg)'}}/> }),
    ScrollDownArrow: styledPart(ScrollDownArrow, 'select', 'scroll-down-arrow', { children: <DropdownIndicator/> }),
    Portal: configuredPart(Portal, 'select', 'portal'),
} as const;

export interface SelectFieldItem { value: string; label: string; disabled?: boolean; }
export interface SelectFieldProps extends Pick<HTMLAttributes<HTMLElement>, 'id' | 'className' | 'style' | 'tabIndex' | 'onFocus' | 'onBlur' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'> {
    items: readonly SelectFieldItem[];
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    name?: string;
    form?: string;
    required?: boolean;
    disabled?: boolean;
    invalid?: boolean;
    placeholder?: string;
    /** Use the operating system picker when the primary pointer is coarse. */
    nativeOnMobile?: boolean;
    /** Explicit native picker on every device. */
    native?: boolean;
    size?: VisualVariant<'select', 'size'>;
    variant?: VisualVariant<'select', 'variant'>;
    tone?: VisualVariant<'select', 'tone'>;
    ref?: Ref<HTMLButtonElement | HTMLSelectElement>;
}
type SelectControl = HTMLButtonElement | HTMLSelectElement;

/** Preserve logical focus when a native select replaces its themed trigger or open listbox. */
export function useSelectFocusHandoff(ref?: Ref<SelectControl>) {
    const previous = useRef<Document | null>(null);
    return useCallback((node: SelectControl | null) => {
        if (!node) return;
        const doc = node.ownerDocument;
        const cleanup = typeof ref === 'function' ? ref(node) : undefined;
        if (ref && typeof ref !== 'function') ref.current = node;
        if (previous.current === doc && doc.hasFocus() && doc.activeElement === doc.body && !node.disabled)
            node.focus({ preventScroll: true });
        previous.current = null;
        return () => {
            const root = node.getRootNode() as Document | ShadowRoot;
            const active = root.activeElement ?? doc.activeElement;
            const listId = node.getAttribute('aria-controls');
            const list = listId && (root.getElementById(listId) ?? doc.getElementById(listId));
            previous.current = doc.hasFocus() && (active === node || (list && list.contains(active))) ? doc : null;
            if (typeof cleanup === 'function') cleanup();
            else if (typeof ref === 'function') ref(null);
            else if (ref) ref.current = null;
        };
    }, [ref]);
}

/** String-valued convenience control; compound Select remains available for richer collections. */
export function SelectField(input: SelectFieldProps) {
    const { items, value, defaultValue = null, onValueChange, name, form, required, disabled, invalid, placeholder, nativeOnMobile = false, native = false, size, variant, tone, ref, ...props } = useConfiguredProps('select-field', 'root', input);
    const environment = useEnvironment();
    const coarse = useMediaQuery('(pointer: coarse)', false, environment.ownerDocument?.defaultView ?? undefined);
    const usingNative = native || (nativeOnMobile && coarse);
    const [selected, setSelected] = useControllableState<string | null>({ value, defaultValue, onChange: onValueChange });
    const resetState = useRef({ value, defaultValue, selected, setSelected });
    resetState.current = { value, defaultValue, selected, setSelected };
    const control = useRef<HTMLButtonElement | HTMLSelectElement | null>(null);
    const ownRef = useCallback((node: HTMLButtonElement | HTMLSelectElement | null) => {
        control.current = node;
        const cleanup = typeof ref === 'function' ? ref(node) : undefined;
        if (ref && typeof ref !== 'function') ref.current = node;
        return () => { control.current = null; if (typeof cleanup === 'function') cleanup(); else if (typeof ref === 'function') ref(null); else if (ref) ref.current = null; };
    }, [ref]);
    const setRef = useSelectFocusHandoff(ownRef);
    useEffect(() => {
        const document = control.current?.ownerDocument, view = document?.defaultView;
        if (!document || !view) return;
        let timer = 0;
        const reset = (event: Event) => {
            if (event.target !== control.current?.form) return;
            view.clearTimeout(timer);
            timer = view.setTimeout(() => {
                if (event.defaultPrevented || !control.current?.isConnected || event.target !== control.current.form) return;
                const current = resetState.current;
                const next = current.value === undefined ? current.defaultValue : current.selected;
                if (control.current.tagName === 'SELECT') (control.current as HTMLSelectElement).value = next ?? '';
                if (current.value === undefined) current.setSelected(next);
            }, 0);
        };
        // Form ownership can change without a prop update (late/replaced forms).
        // Capture on the owner document, then resolve the live owner per event.
        document.addEventListener('reset', reset, true);
        return () => { view.clearTimeout(timer); document.removeEventListener('reset', reset, true); };
    }, [usingNative, environment.ownerDocument]);
    if (items.some(item => !item.value) || new Set(items.map(item => item.value)).size !== items.length) throw new Error('SelectField requires unique nonempty string values');
    const common = { ...props, ref: setRef, 'aria-invalid': invalid || props['aria-invalid'], 'data-native-select-field': usingNative || undefined };
    if (usingNative) return <NativeSelect {...common} className={['faye-ui-select-field', props.className].filter(Boolean).join(' ')} name={name} form={form} required={required} disabled={disabled} data-tone={tone} size={size} variant={variant} value={selected ?? ''} onChange={event => setSelected(event.target.value || null)}>
        <option value="" disabled={required}>{placeholder ?? ''}</option>{items.map(item => <option key={item.value} value={item.value} disabled={item.disabled}>{item.label}</option>)}
    </NativeSelect>;
    return <Select.Root items={items} value={selected} onValueChange={next => setSelected(next)} name={name} form={form} required={required} disabled={disabled}>
        <Select.Trigger {...common} form={form} variants={{ size, variant, tone }}><Select.Value placeholder={placeholder}/><Select.Icon/></Select.Trigger>
        <Select.Portal><Select.Positioner><Select.Popup><Select.List>{items.map(item => <Select.Item key={item.value} value={item.value} disabled={item.disabled}><Select.ItemText>{item.label}</Select.ItemText><Select.ItemIndicator/></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal>
    </Select.Root>;
}
