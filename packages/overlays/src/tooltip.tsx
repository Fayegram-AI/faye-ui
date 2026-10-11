'use client';
import { Tooltip as Base } from '@base-ui/react/tooltip';
import { styledPart } from '@fayegram-ai/provider/parts';
import { createContext, forwardRef, useContext, useEffect, useId, useMemo, useState, type ComponentProps } from 'react';
import { PortalTheme, useEnvironment } from '@fayegram-ai/provider/provider';
import './tooltip.css';
const DescriptionContext = createContext<{
    generatedId: string;
    descriptionId?: string;
    register: (id: string | undefined) => void;
} | undefined>(undefined);
const AccessibleRoot: typeof Base.Root = props => {
    const generatedId = useId(), [descriptionId, register] = useState<string | undefined>(undefined);
    const value = useMemo(() => ({ generatedId, descriptionId, register }), [generatedId, descriptionId]);
    return <DescriptionContext.Provider value={value}><Base.Root {...props}/></DescriptionContext.Provider>;
};
const AccessibleTrigger: typeof Base.Trigger = props => {
    const context = useContext(DescriptionContext);
    const describedBy = [props['aria-describedby'], context?.descriptionId].filter(Boolean).join(' ') || undefined;
    return <Base.Trigger {...props} aria-describedby={describedBy}/>;
};
const AccessiblePopup: typeof Base.Popup = forwardRef<HTMLDivElement, ComponentProps<typeof Base.Popup>>((props, ref) => {
    const context = useContext(DescriptionContext), fallbackId = useId();
    const id = props.id ?? context?.generatedId ?? fallbackId;
    const register = context?.register;
    useEffect(() => { register?.(id); return () => register?.(undefined); }, [register, id]);
    return <Base.Popup {...props} ref={ref} id={id} role={props.role ?? 'tooltip'}/>;
});
function Portal({ children, container, ...props }: ComponentProps<typeof Base.Portal>) { const environment = useEnvironment(); return <Base.Portal {...props} container={container ?? environment.portalContainer ?? environment.ownerDocument?.body}><PortalTheme>{children}</PortalTheme></Base.Portal>; }
export const Tooltip = {
    Provider: Base.Provider,
    Root: AccessibleRoot,
    Trigger: styledPart(AccessibleTrigger, 'tooltip', 'trigger'),
    Positioner: styledPart(Base.Positioner, 'tooltip', 'positioner', { sideOffset: 6 }),
    Popup: styledPart(AccessiblePopup, 'tooltip', 'popup'),
    Arrow: styledPart(Base.Arrow, 'tooltip', 'arrow'),
    Portal,
} as const;
