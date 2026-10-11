'use client';
import './context-menu.css';
import { ContextMenu as Base } from '@base-ui/react/context-menu';
import { styledPart } from '@fayegram-ai/provider/parts';
import { Menu } from './menu.js';
/** Context menus reuse menu semantics and are an enhancement, never the sole action path. */
const Trigger = styledPart(Base.Trigger, 'context-menu', 'trigger');
export const ContextMenu: Omit<typeof Menu, 'Root' | 'Trigger'> & { readonly Root: typeof Base.Root; readonly Trigger: typeof Trigger } = { ...Menu, Root: Base.Root, Trigger };
