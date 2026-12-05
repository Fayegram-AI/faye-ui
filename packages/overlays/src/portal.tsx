'use client';
import { createPortal } from 'react-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { PortalTheme } from '@fayegram-ai/provider/provider';
import { useEnvironment } from '@fayegram-ai/provider/context';
export interface PortalProps {
    children: ReactNode;
    container?: HTMLElement | ShadowRoot | null;
    disabled?: boolean;
}
export function Portal({ children, container, disabled = false }: PortalProps) {
    const [mounted, setMounted] = useState(false);
    const environment = useEnvironment();
    useEffect(() => { setMounted(true); }, []);
    if (disabled)
        return <>{children}</>;
    if (!mounted)
        return null;
    return createPortal(<PortalTheme>{children}</PortalTheme>, container ?? environment.portalContainer ?? environment.ownerDocument?.body ?? document.body);
}
