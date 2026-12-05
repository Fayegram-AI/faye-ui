import { type ReactNode, type HTMLAttributes } from 'react';
import { Text, Heading, type HeadingProps } from '@fayegram-ai/core/text';
import { cx } from '@fayegram-ai/core/utils';
import './content.css';
export function PageHeader({ eyebrow, title, description, actions, headingLevel = 1, titleSize = 'lg', className, ...props }: Omit<HTMLAttributes<HTMLElement>, 'title'> & {
    eyebrow?: ReactNode;
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /** Visual size is independent of the semantic heading level. */
    titleSize?: HeadingProps['size'];
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
}) { return <header {...props} className={cx('faye-ui-page-header', className)}><div>{eyebrow && <div className="faye-ui-page-eyebrow">{eyebrow}</div>}<Heading level={headingLevel} size={titleSize}>{title}</Heading>{description && <Text as="p" tone="muted" className="faye-ui-page-description">{description}</Text>}</div>{actions && <div className="faye-ui-page-actions">{actions}</div>}</header>; }
export function EmptyState({ title, description, icon, action, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    action?: ReactNode;
}) { return <div {...props} className={cx('faye-ui-empty-state', className)}>{icon && <div className="faye-ui-empty-icon" aria-hidden="true">{icon}</div>}<Heading level={3} size="sm">{title}</Heading>{description && <Text as="p" tone="muted" className="faye-ui-empty-description">{description}</Text>}{action && <div>{action}</div>}</div>; }
export function FormSection({ title, description, children, ...props }: Omit<HTMLAttributes<HTMLFieldSetElement>, 'title'> & {
    title: ReactNode;
    description?: ReactNode;
}) { return <fieldset {...props} className={cx('faye-ui-form-section', props.className)}><legend>{title}</legend>{description && <Text as="p" tone="muted" size="sm" className="faye-ui-form-section-description">{description}</Text>}<div className="faye-ui-form-section-body">{children}</div></fieldset>; }
export function FilterBar({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={cx('faye-ui-filter-bar', className)}>{children}</div>; }
