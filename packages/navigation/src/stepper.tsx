import { Check, CircleAlert } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import type { ReactNode, HTMLAttributes, Ref } from 'react';
import './stepper.css';
export interface Step {
    key: string;
    label: ReactNode;
    description?: ReactNode;
    status?: 'complete' | 'current' | 'upcoming' | 'error';
    disabled?: boolean;
    optional?: boolean;
    errorMessage?: ReactNode;
}
export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
    steps: readonly Step[];
    label?: string;
    activeStep?: string;
    orientation?: 'horizontal'|'vertical';
    nonLinear?: boolean;
    onStepChange?: (key: string, index: number) => void;
    optionalLabel?: ReactNode;
    errorLabel?: string;
    profile?: ComponentProfile;
    ref?: Ref<HTMLOListElement>;
}
/** Application-owned progress/navigation. Static when onStepChange is omitted. */
export function Stepper({ steps, label = 'Progress', activeStep, orientation, nonLinear = false, onStepChange, optionalLabel = 'Optional', errorLabel = 'Error', profile, className, ...props }: StepperProps) {
    const current=activeStep===undefined?steps.findIndex(step=>step.status==='current'):steps.findIndex(step=>step.key===activeStep);
    const root=profilePart(profile,'stepper','root',{orientation});
    const part = (name: string, status: string) => profilePart(profile, 'stepper', name, { ...root.variants, status });
    return <ol {...root.attributes} {...props} className={cx('faye-ui-stepper',root.className,className)} aria-label={label} data-orientation={root.variants.orientation??'horizontal'}>{steps.map((step,index)=>{
        const active=index===current, status=step.status??(active?'current':'upcoming');
        const disabled=step.disabled||(!nonLinear&&index>current&&status!=='complete');
        const number=part('indicator',status),content=part('content',status),item=part('item',status),action=part('action',status);
        const contents=<><span {...number.attributes} className={cx('faye-ui-step-number',number.className)} data-active={active||undefined} aria-hidden={status==='error'?undefined:true}>{status==='complete'?<Icon icon={Check} size="sm"/>:status==='error'?<Icon icon={CircleAlert} size="sm" label={errorLabel}/>:index+1}</span><div {...content.attributes} className={cx('faye-ui-step-content',content.className)}><span>{step.label}</span>{step.optional&&<small>{optionalLabel}</small>}{step.description!=null&&<p className="faye-ui-step-description">{step.description}</p>}{step.errorMessage!=null&&<p className="faye-ui-step-error">{step.errorMessage}</p>}</div></>;
        return <li {...item.attributes} key={step.key} className={item.className} data-status={status} data-invalid={status==='error'||undefined} data-active={active||undefined} aria-current={active&&!onStepChange?'step':undefined}>{onStepChange?<button {...action.attributes} type="button" className={cx('faye-ui-step-action',action.className)} aria-current={active?'step':undefined} disabled={disabled} onClick={()=>onStepChange(step.key,index)}>{contents}</button>:contents}</li>;
    })}</ol>;
}
