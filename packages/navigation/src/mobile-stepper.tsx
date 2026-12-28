import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './mobile-stepper.css';
export interface MobileStepperProps extends HTMLAttributes<HTMLDivElement> {
    steps: number; activeStep: number; variant?: 'dots'|'progress'|'text'; label?: string;
    backButton?: ReactNode; nextButton?: ReactNode; formatLabel?: (current:number,total:number)=>ReactNode;
    profile?: ComponentProfile; ref?: Ref<HTMLDivElement>;
}
export function MobileStepper({steps,activeStep,variant,label='Progress',backButton,nextButton,formatLabel=(current,total)=>`${current} of ${total}`,profile,className,...props}:MobileStepperProps){
    if(!Number.isInteger(steps)||steps<1||!Number.isInteger(activeStep)||activeStep<0||activeStep>=steps)throw new RangeError('Mobile step must be within a positive integer step count');
    const root=profilePart(profile,'mobile-stepper','root',{variant}),resolved=root.variants.variant??'dots';
    const indicator = profilePart(profile, 'mobile-stepper', 'indicator', { ...root.variants, variant: resolved });
    return <div {...root.attributes} {...props} className={cx('faye-ui-mobile-stepper',root.className,className)} data-variant={resolved}>{backButton}<div className={cx('faye-ui-mobile-stepper-indicator',indicator.className)} {...indicator.attributes}>
        {resolved==='progress'?<><progress className="faye-ui-mobile-stepper-label" aria-label={label} max={steps} value={activeStep+1}/><span className="faye-ui-mobile-stepper-track" aria-hidden="true"><span className="faye-ui-mobile-stepper-fill" style={{inlineSize:`${(activeStep+1)/steps*100}%`}}/></span></>:resolved==='dots'?<span className="faye-ui-mobile-stepper-dots" aria-hidden="true">{Array.from({length:steps},(_,index)=><span key={index} data-active={index===activeStep||undefined}/>)}</span>:null}
        <span role="status" aria-label={label} className={resolved==='text'?undefined:'faye-ui-mobile-stepper-label'}><bdi>{formatLabel(activeStep+1,steps)}</bdi></span>
    </div>{nextButton}</div>;
}
