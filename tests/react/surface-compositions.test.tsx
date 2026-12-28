import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { render, screen, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { Card,CardTitle,CardDescription,CardMedia,CardBody,CardActions,CardPrimaryAction } from '@fayegram-ai/faye-ui/core/surface';
import { List,ListItem,ListItemButton,ListSubheader } from '@fayegram-ai/faye-ui/display/list';
import { PackedMasonry } from '@fayegram-ai/faye-ui/display/packed-masonry';
it('card profiles render without a provider and native primary refs preserve independent actions',()=>{
    const profile={schemaVersion:1 as const,id:'story',component:'card',classes:{root:'story-card',title:'story-title'},defaults:{padding:'sm'}};
    const ref=createRef<HTMLAnchorElement>();let saves=0;
    render(<Card profile={profile}><CardTitle profile={profile} level={2}>Story</CardTitle><CardDescription>Summary</CardDescription><CardMedia ratio={1}><img alt=""/></CardMedia><CardBody><CardPrimaryAction href="#story" ref={ref}>Read story</CardPrimaryAction></CardBody><CardActions><button onClick={()=>saves++}>Save story</button></CardActions></Card>);
    expect(screen.getByRole('heading',{level:2})).toHaveClass('story-title');expect(ref.current).toBe(screen.getByRole('link',{name:'Read story'}));
    fireEvent.click(screen.getByRole('button',{name:'Save story'}));expect(saves).toBe(1);
    expect(screen.getByRole('link').querySelector('button')).toBeNull();
});
it('lists and packed media have useful server markup and retain source order',()=>{
    const html=renderToStaticMarkup(<><List><ListSubheader>Saved</ListSubheader><ListItem><ListItemButton selected disabled>Unavailable</ListItemButton></ListItem></List><PackedMasonry columns={2}><article>First</article><article>Second</article></PackedMasonry></>);
    const fixture = document.createElement('div');
    fixture.innerHTML = html;
    const list = fixture.querySelector('ul')!;
    expect([...list.children].map(node => [node.localName, node.getAttribute('role')])).toEqual([['li', null], ['li', null]]);
    expect(list.querySelector('[role="heading"]')?.textContent).toBe('Saved');
    expect(html).toContain('aria-pressed="true"');expect(html).toContain('disabled=""');expect(html.indexOf('First')).toBeLessThan(html.indexOf('Second'));expect(html).not.toContain('data-measured');
});
