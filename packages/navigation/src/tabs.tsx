'use client';
import { Tabs as Base } from '@base-ui/react/tabs';
import { styledPart } from '@fayegram-ai/provider/parts';
import './tabs.css';
export const Tabs = {
    Root: styledPart(Base.Root, 'tabs', 'root'),
    List: styledPart(Base.List, 'tabs', 'list'),
    Tab: styledPart(Base.Tab, 'tabs', 'tab'),
    Panel: styledPart(Base.Panel, 'tabs', 'panel'),
    Indicator: styledPart(Base.Indicator, 'tabs', 'indicator'),
} as const;
