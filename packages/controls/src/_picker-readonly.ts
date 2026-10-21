'use client';
import { createContext } from 'react';

// Browsing a read-only picker is allowed; clearing its value is not.
export const PickerReadOnlyContext = createContext(false);
