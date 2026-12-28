"use client";
import type { ReactNode } from 'react';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
export function ClientProvider({ children }: {
    children: ReactNode;
}) { return <FayeUIProvider serverScheme="light">{children}</FayeUIProvider>; }
