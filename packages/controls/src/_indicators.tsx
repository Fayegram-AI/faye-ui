import { ChevronDown, X, Check } from '@lucide/icons';
import { Icon } from '@faye-ui/core/icon';
import type { SVGProps } from 'react';

type IndicatorProps = Omit<SVGProps<SVGSVGElement>, 'children'>;
export function DropdownIndicator(props: IndicatorProps) { return <Icon icon={ChevronDown} size="sm" {...props}/>; }
export function ClearIndicator(props: IndicatorProps) { return <Icon icon={X} size="sm" {...props}/>; }
export function CheckIndicator(props: IndicatorProps) { return <Icon icon={Check} size="sm" {...props}/>; }
