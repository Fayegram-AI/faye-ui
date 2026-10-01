"use client";
import { useEffect, useState, type ReactNode } from 'react';
/** Show the fallback until the content is ready to render in the browser. */
export function ClientOnly({ children, fallback = null }: {
    children: ReactNode | (() => ReactNode);
    fallback?: ReactNode;
}) { const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), []); return mounted ? (typeof children === 'function' ? children() : children) : fallback; }
