import { Check } from '@lucide/icons';
import { Icon } from '@fayegram-ai/core/icon';
import type { ReactNode } from 'react';
import './stepper.css';
export interface Step {
    key: string;
    label: ReactNode;
    description?: ReactNode;
    status?: 'complete' | 'current' | 'upcoming';
}
/** Show progress through an ordered list of steps. */
export function Stepper({ steps, label = 'Progress' }: {
    steps: readonly Step[];
    label?: string;
}) { return <ol className="faye-stepper" aria-label={label}>{steps.map((step, index) => <li key={step.key} data-status={step.status ?? 'upcoming'} aria-current={step.status === 'current' ? 'step' : undefined}><span className="faye-step-number" aria-hidden="true">{step.status === 'complete' ? <Icon icon={Check} size="sm"/> : index + 1}</span><div><span>{step.label}</span>{step.description != null && typeof step.description !== 'boolean' && <p>{step.description}</p>}</div></li>)}</ol>; }
