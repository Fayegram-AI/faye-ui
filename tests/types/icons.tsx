import { Search } from '@lucide/icons';
import { FayeMark } from '@fayegram-ai/faye-ui/icons';
import { FayeMark as DirectMark } from '@fayegram-ai/faye-ui/icons/faye-mark';
import { Icon, type IconProps } from '@fayegram-ai/faye-ui/core/icon';
import type { IconDefinition } from '@fayegram-ai/faye-ui/contracts/icon';
const upstream: IconDefinition = Search;
const custom: IconDefinition = FayeMark;
const nested: IconDefinition = { width: 32, height: 16, node: [['g', { transform: 'translate(1 1)' }, [['rect', { width: 4, height: 3 }]]]] };
const usage = <><Icon icon={upstream}/><Icon icon={custom} label="Faye"/><Icon icon={DirectMark}/><Icon icon={nested}/><Icon label="Legacy"><path d="M0 0h1"/></Icon></>;
const props: IconProps = { icon: Search, size: 'sm', ref: node => { node?.getBoundingClientRect(); } };
// @ts-expect-error icon data and graphical children are distinct input modes
const mixed = <Icon icon={Search}><path d="M0 0h1"/></Icon>;
// @ts-expect-error definitions contain portable attribute values, not event callbacks
const executable: IconDefinition = { node: [['path', { onClick: () => {} }]] };
// @ts-expect-error size must be a supported icon size
const size = <Icon icon={Search} size="huge"/>;
void [usage, props, mixed, executable, size];
