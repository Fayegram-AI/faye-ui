'use client';
import { createContext } from 'react';

/** Context menu descendants share a viewport anchor, including nested menus.
 * A closed context menu still owns that anchor. Null denotes an ordinary menu. */
export const ContextMenuOpen = /* @__PURE__ */ createContext<boolean | null>(null);
