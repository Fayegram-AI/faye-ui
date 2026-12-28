'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { Progress as Base } from '@base-ui/react/progress';
import { styledPart } from '@fayegram-ai/provider/parts';
import type { ComponentProps, ReactNode } from 'react';
import { progressValue } from './_progress-value.js';
import './progress.css';
export interface ProgressRootProps extends ComponentProps<typeof Base.Root> {
    /** Physical direction of indeterminate/query motion, independent of text direction. */
    animationDirection?: 'ltr' | 'rtl';
}
function Root({ animationDirection = 'ltr', ...props }: ProgressRootProps) { return <Base.Root {...props} data-animation-direction={animationDirection}/>; }
export const Progress = {
    Root: styledPart(Root, 'progress', 'root'),
    Track: styledPart(Base.Track, 'progress', 'track'),
    Indicator: styledPart(Base.Indicator, 'progress', 'indicator'),
    Value: styledPart(Base.Value, 'progress', 'value'),
    Label: styledPart(Base.Label, 'progress', 'label'),
    Buffer: styledPart('div', 'progress', 'buffer'),
} as const;
export interface LinearProgressProps extends Omit<ComponentProps<typeof Progress.Root>, 'value' | 'children'> {
    value?: number | null;
    bufferValue?: number;
    mode?: 'determinate' | 'indeterminate' | 'buffer' | 'query';
    label?: ReactNode;
    showValue?: boolean;
}
/** A buffer is a visual loaded amount; the accessible value remains completed work. */
export function LinearProgress(input: LinearProgressProps) {
    const { value = null, bufferValue, mode = value === null ? 'indeterminate' : 'determinate', min = 0, max = 100, label, showValue, ...props } = useConfiguredProps('linear-progress', 'root', input);
    const progress = progressValue(mode === 'indeterminate' || mode === 'query' ? null : value, min, max);
    const buffer = progressValue(bufferValue ?? progress.value ?? min, min, max);
    return <Progress.Root {...props} value={progress.value} min={min} max={max} data-mode={mode}>
        {label != null && <Progress.Label>{label}</Progress.Label>}
        <Progress.Track>
            {mode === 'buffer' && <Progress.Buffer aria-hidden="true" style={{ width: `${Math.max(buffer.percent ?? 0, progress.percent ?? 0)}%` }}/>}
            <Progress.Indicator/>
        </Progress.Track>
        {showValue && progress.value !== null && <Progress.Value/>}
    </Progress.Root>;
}
