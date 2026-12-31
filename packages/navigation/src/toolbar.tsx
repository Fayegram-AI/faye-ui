'use client';
import { Toolbar as Base } from '@base-ui/react/toolbar';
import { styledPart, styledPressable } from '@fayegram-ai/provider/parts';
import './toolbar.css';
export const Toolbar = {
    Root: styledPart(Base.Root, 'toolbar', 'root'),
    Button: styledPressable(Base.Button, 'toolbar', 'button'),
    Link: styledPart(Base.Link, 'toolbar', 'link'),
    Input: styledPart(Base.Input, 'toolbar', 'input'),
    Separator: styledPart(Base.Separator, 'toolbar', 'separator'),
    Group: styledPart(Base.Group, 'toolbar', 'group'),
} as const;
