'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { createPortal } from 'react-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { useThemedPortalProps, type PortalContainer } from '@fayegram-ai/provider/provider';
export interface PortalProps {
    children: ReactNode;
    /** Omit to inherit the default destination. Pass null to wait for a host. */
    container?: PortalContainer;
    disabled?: boolean;
}
export function Portal(input: PortalProps) {
    const { children, container, disabled = false } = useConfiguredProps('portal', 'root', input);
    const [mounted, setMounted] = useState(false);
    const portal = useThemedPortalProps({ children, container });
    useEffect(() => { setMounted(true); }, []);
    if (disabled)
        return <>{children}</>;
    if (!mounted || portal.container === null)
        return null;
    return createPortal(portal.children, portal.container ?? document.body);
}
