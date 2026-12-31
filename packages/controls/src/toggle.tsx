'use client';
import { Toggle as Base } from '@base-ui/react/toggle';
import { styledPressable } from '@fayegram-ai/provider/parts';
import './toggle.css';
export const Toggle = styledPressable(Base, 'toggle', 'root');
