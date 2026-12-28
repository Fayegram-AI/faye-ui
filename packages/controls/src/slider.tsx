'use client';
import { Slider as Base, type SliderRootProps as BaseSliderRootProps } from '@base-ui/react/slider';
import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import type { InteractionOptions } from '@fayegram-ai/contracts/interaction';
import type { VisualVariants } from '@fayegram-ai/contracts/visual-variants';
import { cx } from '@fayegram-ai/core/utils';
import { styledPart } from '@fayegram-ai/provider/parts';
import { ComponentStyleScope, useComponentStyle, useConfiguredProps, useInteractionVisuals } from '@fayegram-ai/provider/context';
import './slider.css';
import { useFieldsetDisabled } from './_fieldset-disabled.js';
export type SliderRootProps<Value extends number | readonly number[] = number | readonly number[]> = BaseSliderRootProps<Value> & {
    variants?: VisualVariants<'slider'>;
    interaction?: InteractionOptions;
    ref?: Ref<HTMLDivElement>;
    /** Transform displayed/announced values while retaining raw values for forms and positioning. */
    scale?: (value: number) => number;
    formatValue?: (value: number) => string;
};
const Model = createContext({min:0,max:100,orientation:'horizontal',scale:(value:number) => value,formatValue:undefined as ((value:number) => string) | undefined});
const emptyVariants = Object.freeze({});
/** Preserve scalar/range inference through the styling boundary. */
function Root<Value extends number | readonly number[]>(input: SliderRootProps<Value>) {
    const { value, defaultValue, onValueChange, onValueCommitted, children, ...props } = useConfiguredProps('slider', 'root', input);
    const [internal, setInternal] = useState<Value>(defaultValue ?? (props.min ?? 0) as Value);
    const controlled = useRef(value !== undefined);
    if (controlled.current !== (value !== undefined)) throw new Error('A slider changed controlledness');
    const anchor = useRef<HTMLInputElement>(null), latest = useRef({ value, initial: defaultValue ?? (props.min ?? 0) as Value });
    const fieldsetDisabled = useFieldsetDisabled(anchor);
    latest.current = { value, initial: defaultValue ?? (props.min ?? 0) as Value };
    useEffect(() => {
        const doc = anchor.current?.ownerDocument;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const reset = (event: Event) => {
            if (event.target !== anchor.current?.form) return;
            clearTimeout(timer);
            timer = setTimeout(() => { if (!event.defaultPrevented && latest.current.value === undefined) setInternal(latest.current.initial); }, 0);
        };
        doc?.addEventListener('reset', reset, true);
        return () => { clearTimeout(timer); doc?.removeEventListener('reset', reset, true); };
    }, []);
    return <StyledRoot<Value> {...props} disabled={props.disabled || fieldsetDisabled} value={value ?? internal} onValueChange={(next, details) => {
        if (anchor.current?.matches(':disabled')) { details.cancel(); return; }
        onValueChange?.(next, details);
        if (!details.isCanceled && value === undefined) setInternal(next as Value);
    }} onValueCommitted={(next, details) => { if (!anchor.current?.matches(':disabled')) onValueCommitted?.(next, details); }}>
        {children}<input type="hidden" ref={anchor} form={props.form}/>
    </StyledRoot>;
}
function StyledRoot<Value extends number | readonly number[]>({ variants, className, interaction, style: incomingStyle, scale = (value:number) => value, formatValue, ...props }: SliderRootProps<Value>) {
    const style = useComponentStyle('slider', 'root', variants);
    const feedback = useInteractionVisuals(interaction);
    const mergedStyle: BaseSliderRootProps<Value>['style'] = typeof incomingStyle === 'function' ? state => ({ ...feedback.style, ...incomingStyle(state) }) : { ...feedback.style, ...incomingStyle };
    const names = typeof className === 'function' ? (state: Base.Root.State) => cx('faye-ui-slider-root', style.className, className(state)) : cx('faye-ui-slider-root', style.className, className);
    const element = <Base.Root<Value> {...style.attributes} {...props} {...feedback.attributes} style={mergedStyle} data-faye-ui-component="slider" data-faye-ui-part="root" className={names}/>;
    const scoped = <ComponentStyleScope name="slider" variants={variants ?? emptyVariants}>{element}</ComponentStyleScope>;
    return <Model.Provider value={{min:props.min ?? 0,max:props.max ?? 100,orientation:props.orientation ?? 'horizontal',scale,formatValue}}>{scoped}</Model.Provider>;
}
function Thumb(props: ComponentProps<typeof Base.Thumb>) {
    const model = useContext(Model);
    return <Base.Thumb data-faye-ui-focus-part="" {...props} getAriaValueText={props.getAriaValueText ?? (props['aria-valuetext'] === undefined ? (formatted,value) => model.formatValue?.(model.scale(value)) ?? (model.scale(value) === value ? formatted : String(model.scale(value))) : undefined)}/>;
}
function Value({ children, dir, ...props }: ComponentProps<typeof Base.Value>) {
    const model = useContext(Model);
    // A formatted range can use a different language from the track. Keep
    // custom content and an explicit direction under the caller's control.
    if (children !== undefined) return <Base.Value {...props} dir={dir}>{children}</Base.Value>;
    return <Base.Value {...props} dir={dir ?? 'auto'}>
        {(formatted, values) => values.map((value, index) => {
            const scaled = model.scale(value);
            return model.formatValue?.(scaled) ?? (scaled === value ? formatted[index] : String(scaled));
        }).join(' – ')}
    </Base.Value>;
}
export interface SliderMark { value: number; label?: ReactNode }
function SliderMarks({ marks, className, ...props }: HTMLAttributes<HTMLDivElement> & { marks: readonly SliderMark[] }) {
    const model = useContext(Model);
    if (marks.some(mark => !Number.isFinite(mark.value) || mark.value < model.min || mark.value > model.max)) {
        throw new RangeError('Slider marks must be inside its domain');
    }
    // The track owns positioning. Only the label participates in automatic text direction.
    return <div {...props} className={cx('faye-ui-slider-marks', className)} data-orientation={model.orientation} aria-hidden="true">
        {marks.map((mark, index) => <span
            key={index}
            className="faye-ui-slider-mark"
            data-edge={mark.value === model.min ? 'start' : mark.value === model.max ? 'end' : undefined}
            style={{ '--_mark-position': `${100 * (mark.value - model.min) / (model.max - model.min)}%` } as React.CSSProperties}
        >
            <span className="faye-ui-slider-mark-dot"/>
            {mark.label != null && <span className="faye-ui-slider-mark-label" data-faye-ui-text>{mark.label}</span>}
        </span>)}
    </div>;
}
export type DiscreteSliderProps<Value extends number | readonly number[]> = Omit<SliderRootProps<Value>, 'min' | 'max' | 'step' | 'thumbCollisionBehavior'> & {allowedValues:readonly number[]};
/** Nonuniform values retain their numeric positions; keyboard advances through allowed values without getting stuck. */
function DiscreteRoot<Value extends number | readonly number[]>(input: DiscreteSliderProps<Value>) {
    const {allowedValues,value,defaultValue,onValueChange,onValueCommitted,minStepsBetweenValues = 0,children,...props} = useConfiguredProps('slider', 'discrete-root', input, undefined, 'root');
    const controlled = useRef(value !== undefined);
    if (controlled.current !== (value !== undefined)) throw new Error('A discrete slider changed controlledness');
    if (allowedValues.length < 2 || allowedValues.some((n,index) => !Number.isFinite(n) || index > 0 && n <= allowedValues[index-1]!)) throw new RangeError('Allowed slider values must be finite and strictly increasing');
    if (!Number.isSafeInteger(minStepsBetweenValues) || minStepsBetweenValues < 0) throw new RangeError('Invalid minimum allowed-value distance');
    const initial = defaultValue ?? allowedValues[0] as Value;
    const [internal,setInternal] = useState<Value>(initial), current = value ?? internal;
    const latest = useRef({value,initial}); latest.current = {value,initial};
    const resetAnchor = useRef<HTMLInputElement>(null), fallbackId = useId();
    const fieldsetDisabled = useFieldsetDisabled(resetAnchor);
    const rawCurrent: number | readonly number[] = current;
    const values: readonly number[] = typeof rawCurrent === 'number' ? [rawCurrent] : rawCurrent;
    if (!values.length || values.some((n,index) => !allowedValues.includes(n) || index > 0 && allowedValues.indexOf(n)-allowedValues.indexOf(values[index-1]!) < minStepsBetweenValues)) throw new RangeError('Slider value must belong to its allowed values and respect minimum distance');
    useEffect(() => {
        const doc = resetAnchor.current?.ownerDocument;
        let resetTimer: ReturnType<typeof setTimeout> | undefined;
        const reset = (event: Event) => { if (event.target === resetAnchor.current?.form) { clearTimeout(resetTimer); resetTimer = setTimeout(() => { if (!event.defaultPrevented && latest.current.value === undefined) setInternal(latest.current.initial); },0); } };
        doc?.addEventListener('reset',reset,true); return () => { clearTimeout(resetTimer); doc?.removeEventListener('reset',reset,true); };
    }, []);
    const precision = Math.max(...allowedValues.map(n => { const [base,exponent] = String(n).split('e'); return Math.max(0,(base!.split('.')[1]?.length ?? 0)-Number(exponent ?? 0)); }));
    const step = 10 ** -precision;
    const lastChange = useRef<{next:Value} | undefined>(undefined);
    const snap = (candidate: number | readonly number[], details: Base.Root.ChangeEventDetails): Value => {
        const proposed = typeof candidate === 'number' ? [candidate] : [...candidate];
        const index = Math.min(values.length-1,Math.max(0,details.activeThumbIndex)), previous = values[index]!;
        const lowest = index ? allowedValues.indexOf(values[index-1]!)+minStepsBetweenValues : 0;
        const highest = index < values.length-1 ? allowedValues.indexOf(values[index+1]!)-minStepsBetweenValues : allowedValues.length-1;
        const choices = allowedValues.slice(lowest,highest+1);
        let selected = choices.reduce((best,n) => Math.abs(n-proposed[index]!) < Math.abs(best-proposed[index]!) ? n : best,choices[0]!);
        if (details.reason === 'keyboard' && selected === previous && proposed[index] !== previous) selected = allowedValues[Math.min(highest,Math.max(lowest,allowedValues.indexOf(previous)+(proposed[index]! > previous ? 1 : -1)))]!;
        const next = [...values]; next[index] = selected;
        return (typeof current === 'number' ? selected : next) as Value;
    };
    return <StyledRoot<Value> {...props} disabled={props.disabled || fieldsetDisabled} id={props.id ?? fallbackId} value={current} min={allowedValues[0]} max={allowedValues.at(-1)!} step={step} minStepsBetweenValues={0} thumbCollisionBehavior="none" onValueChange={(candidate,details) => {
        if (props.disabled || resetAnchor.current?.matches(':disabled')) { details.cancel(); return; }
        const next = snap(candidate,details);
        const nextValues: readonly number[] = typeof next === 'number' ? [next] : next as readonly number[];
        if (nextValues.every((n,index) => n === values[index])) { details.cancel(); return; }
        // Base UI supplies a cloned form event target; preserve actual restricted values there too.
        if ('target' in details.event && details.event.target) Object.assign(details.event.target,{value:next});
        onValueChange?.(next as Value extends number ? number : Value,details);
        if (!details.isCanceled) { lastChange.current = {next}; if (value === undefined) setInternal(next); }
    }} onValueCommitted={(candidate,details) => {
        if (props.disabled || resetAnchor.current?.matches(':disabled')) return;
        const next = lastChange.current?.next ?? current;
        onValueCommitted?.(next as Value extends number ? number : Value,details);
    }}>{children}<input ref={resetAnchor} type="hidden" form={props.form}/></StyledRoot>;
}
export const Slider = {
    Root,
    DiscreteRoot,
    Marks: styledPart(SliderMarks, 'slider', 'marks'),
    Control: styledPart(Base.Control, 'slider', 'control'),
    Track: styledPart(Base.Track, 'slider', 'track'),
    Indicator: styledPart(Base.Indicator, 'slider', 'indicator'),
    Thumb: styledPart(Thumb, 'slider', 'thumb'),
    Value: styledPart(Value, 'slider', 'value'),
} as const;
