'use client';
import { useConfiguredProps } from '@fayegram-ai/provider/context';
import { MoreHorizontal } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';
import { IconButton } from '@fayegram-ai/controls/button';
import { Breadcrumbs, type BreadcrumbsProps } from '@fayegram-ai/navigation/breadcrumbs';
import { Menu } from '@fayegram-ai/overlays/menu';
export interface CollapsedBreadcrumbsProps extends BreadcrumbsProps {
    maxItems?: number;
    beforeCollapse?: number;
    afterCollapse?: number;
    expandLabel?: string;
}
/** Show hidden breadcrumbs in a menu that returns focus to the expansion control when it closes. */
export function CollapsedBreadcrumbs(input: CollapsedBreadcrumbsProps) {
    const { items, maxItems = 4, beforeCollapse = 1, afterCollapse = 1, expandLabel = 'Show hidden path', ...props } = useConfiguredProps('collapsed-breadcrumbs', 'root', input);
    if (![maxItems,beforeCollapse,afterCollapse].every(Number.isSafeInteger) || beforeCollapse < 1 || afterCollapse < 1 || maxItems < beforeCollapse + afterCollapse + 1) throw new RangeError('Invalid breadcrumb collapse counts');
    if (items.length <= maxItems) return <Breadcrumbs {...props} items={items}/>;
    const hidden = items.slice(beforeCollapse, -afterCollapse);
    const menu = <Menu.Root><Menu.Trigger render={<IconButton aria-label={expandLabel} size="sm" variant="ghost"><Icon icon={MoreHorizontal}/></IconButton>}/><Menu.Portal><Menu.Positioner><Menu.Popup>{hidden.map((item,index) => item.href ? <Menu.LinkItem key={index} href={item.href}>{item.label}</Menu.LinkItem> : <Menu.Item key={index} disabled>{item.label}</Menu.Item>)}</Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>;
    return <Breadcrumbs {...props} items={[...items.slice(0,beforeCollapse),{label:menu},...items.slice(-afterCollapse)]}/>;
}
