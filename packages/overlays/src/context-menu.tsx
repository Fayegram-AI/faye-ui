'use client';
import { ContextMenu as Base } from '@base-ui/react/context-menu';
import { styledPart } from '@faye-ui/provider/parts';
import { Menu } from './menu.js';
/** Context menus reuse menu semantics and are an enhancement, never the sole action path. */
export const ContextMenu = { ...Menu, Root: Base.Root, Trigger: styledPart(Base.Trigger, 'context-menu', 'trigger') } as const;
