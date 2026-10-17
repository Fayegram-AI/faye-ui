import type { HTMLAttributes, LiHTMLAttributes, ReactNode, ButtonHTMLAttributes, Ref } from 'react';
import type { ComponentProfile } from '@fayegram-ai/contracts';
import { profilePart } from '@fayegram-ai/core/profile';
import { cx } from '@fayegram-ai/core/utils';
import './list.css';
function part(profile: ComponentProfile | undefined, name: string, className?: string) { const config = profilePart(profile, 'list', name); return { ...config.attributes, className: cx(`faye-ui-list${name === 'root' ? '' : `-${name}`}`, config.className, className) }; }
export function List({ profile, className, ...props }: HTMLAttributes<HTMLUListElement> & { profile?: ComponentProfile; ref?: Ref<HTMLUListElement> }) { return <ul {...part(profile,'root',className)} {...props}/>; }
export function ListItem({ profile, leading, trailing, className, children, ...props }: LiHTMLAttributes<HTMLLIElement> & { profile?: ComponentProfile; leading?: ReactNode; trailing?: ReactNode; ref?: Ref<HTMLLIElement> }) { return <li {...part(profile,'item',className)} {...props}>{leading != null && <span {...part(profile,'leading')}>{leading}</span>}<div {...part(profile,'content')}>{children}</div>{trailing != null && <div {...part(profile,'trailing')}>{trailing}</div>}</li>; }
/** The row action and ListItem.trailing are siblings, so secondary controls never nest. */
export function ListItemButton({ profile, selected, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { profile?: ComponentProfile; selected?: boolean; ref?: Ref<HTMLButtonElement> }) { return <button type="button" {...part(profile,'button',className)} data-selected={selected || undefined} aria-pressed={selected} {...props}/>; }
export function ListSubheader({ profile, className, level = 3, children, ...props }: LiHTMLAttributes<HTMLLIElement> & { profile?: ComponentProfile; level?: number; ref?: Ref<HTMLLIElement> }) { return <li {...part(profile,'subheader',className)} {...props} role="presentation"><div role="heading" aria-level={level}>{children}</div></li>; }
