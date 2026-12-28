import {createRef} from 'react';
import {LinearProgress,Progress} from '@fayegram-ai/faye-ui/feedback/progress';
import {ScrollArea} from '@fayegram-ai/faye-ui/display/scroll-area';
import {Table} from '@fayegram-ai/faye-ui/display/table';
import {Timeline} from '@fayegram-ai/faye-ui/display/timeline';
const sample=<><Progress.Root value={null} animationDirection="rtl"/><LinearProgress mode="query" animationDirection="ltr"/><ScrollArea.Root><ScrollArea.Viewport scrollChaining="contain" ref={createRef<HTMLDivElement>()}/></ScrollArea.Root><Table.Container scrollChaining="auto"/><Timeline orientation="horizontal" ref={createRef<HTMLOListElement>()}/></>;
// @ts-expect-error Linear sweep accepts physical horizontal directions.
const wrongSweep=<LinearProgress animationDirection="up"/>;
// @ts-expect-error Scroll chaining is explicit.
const wrongScroll=<ScrollArea.Viewport scrollChaining="never"/>;
// @ts-expect-error Timeline orientation has two axes.
const wrongTimeline=<Timeline orientation="diagonal"/>;
void [sample,wrongSweep,wrongScroll,wrongTimeline];
