'use client';
import { Menubar as Base } from '@base-ui/react/menubar';
import { scopeMenuRoot, styledPart } from '@fayegram-ai/provider/parts';
import './menubar.css';
const Root = /* @__PURE__ */ scopeMenuRoot(Base, 'menubar');
export const Menubar = styledPart(Root, 'menubar', 'root');
