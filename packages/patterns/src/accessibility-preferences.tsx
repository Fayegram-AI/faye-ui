'use client';
import { useId, type FieldsetHTMLAttributes } from 'react';
import { defaultAccessibility, resolveAccessibility, type AccessibilityPreferences as AccessibilityValues } from '@fayegram-ai/contracts/accessibility';
import { useConfiguredProps, useEnvironment } from '@fayegram-ai/provider/context';
import type { MessageKey } from '@fayegram-ai/provider/messages';
import { NativeSelect } from '@fayegram-ai/controls/native-select';
import { Button } from '@fayegram-ai/controls/button';
import './accessibility-preferences.css';

export interface AccessibilityPreferencesValue extends AccessibilityValues { readonly motion: 'system' | 'reduced' }
export interface AccessibilityPreferencesProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange'> {
    value: AccessibilityPreferencesValue;
    onValueChange: (value: AccessibilityPreferencesValue) => void;
    /** A scoped editor displays the persistent focus setting owned by its host. */
    focusReadOnly?: boolean;
    labels?: Partial<Record<'title' | 'focus' | 'hints' | 'contrast' | 'motion' | 'automatic' | 'keyboardFocus' | 'everyFocus' | 'system' | 'more' | 'reduced' | 'reset', string>>;
}
const messageKeys = { title: 'accessibilityPreferences', focus: 'focusIndicators', hints: 'interactionHints', contrast: 'contrast', motion: 'motion', automatic: 'automatic', keyboardFocus: 'keyboardFocus', everyFocus: 'everyFocus', system: 'systemPreference', more: 'higherContrast', reduced: 'reducedMotion', reset: 'resetAccessibility' } as const satisfies Record<string, MessageKey>;

/** Controlled, optional UI. The application owns persistence and provider updates. */
export function AccessibilityPreferences(input: AccessibilityPreferencesProps) {
    const { value, onValueChange, focusReadOnly, labels, disabled, className, ...props } = useConfiguredProps('accessibility-preferences', 'root', input);
    const id = useId(), { message } = useEnvironment();
    const label = (key: keyof typeof messageKeys) => labels?.[key] ?? message(messageKeys[key]);
    const configured = resolveAccessibility(value && { focus: value.focus, hints: value.hints, contrast: value.contrast });
    if (!value || !['system', 'reduced'].includes(value.motion)) throw new TypeError('Invalid accessibility motion preference');
    const update = (key: keyof AccessibilityPreferencesValue, next: string) => onValueChange({ ...configured, motion: value.motion, [key]: next });
    return <fieldset {...props} disabled={disabled} className={['faye-ui-accessibility-preferences', className].filter(Boolean).join(' ')}>
        <legend>{label('title')}</legend>
        <div className="faye-ui-accessibility-preferences-grid">
            <div className="faye-ui-accessibility-preference"><label htmlFor={`${id}-focus`}>{label('focus')}</label><NativeSelect disabled={focusReadOnly} id={`${id}-focus`} value={configured.focus} onChange={event => update('focus', event.target.value)}><option value="auto">{label('automatic')}</option><option value="always">{label('everyFocus')}</option></NativeSelect></div>
            <div className="faye-ui-accessibility-preference"><label htmlFor={`${id}-hints`}>{label('hints')}</label><NativeSelect id={`${id}-hints`} value={configured.hints} onChange={event => update('hints', event.target.value)}><option value="auto">{label('keyboardFocus')}</option><option value="always">{label('everyFocus')}</option></NativeSelect></div>
            <div className="faye-ui-accessibility-preference"><label htmlFor={`${id}-contrast`}>{label('contrast')}</label><NativeSelect id={`${id}-contrast`} value={configured.contrast} onChange={event => update('contrast', event.target.value)}><option value="system">{label('system')}</option><option value="more">{label('more')}</option></NativeSelect></div>
            <div className="faye-ui-accessibility-preference"><label htmlFor={`${id}-motion`}>{label('motion')}</label><NativeSelect id={`${id}-motion`} value={value.motion} onChange={event => update('motion', event.target.value)}><option value="system">{label('system')}</option><option value="reduced">{label('reduced')}</option></NativeSelect></div>
        </div>
        <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onValueChange({ ...defaultAccessibility, focus: focusReadOnly ? configured.focus : defaultAccessibility.focus, motion: 'system' })}>{label('reset')}</Button>
    </fieldset>;
}
