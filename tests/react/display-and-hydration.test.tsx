import { it, expect } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { FayeUIProvider } from '@fayegram-ai/faye-ui/provider/provider';
import { AvatarGroup } from '@fayegram-ai/faye-ui/display/avatar-group';
import { TablePagination } from '@fayegram-ai/faye-ui/display/table-controls';
import { Rating } from '@fayegram-ai/faye-ui/controls/rating';
import { ImageListItem } from '@fayegram-ai/faye-ui/display/image-list';
it('does not overwrite a dark bootstrap with the stale light hydration snapshot', async () => {
    const root = document.documentElement, previous = root.getAttribute('data-faye-ui-scheme');
    const key = 'faye-ui-test-hydration';
    window.localStorage.setItem(key, 'dark');
    root.dataset.fayeUiScheme = 'dark';
    const values: (string | null)[] = [];
    const observer = new MutationObserver(records => values.push(...records.filter(x => x.attributeName === 'data-faye-ui-scheme').map(x => x.oldValue)));
    observer.observe(root, { attributes: true, attributeOldValue: true });
    const view = render(<FayeUIProvider storageKey={key} serverScheme="light"><span>Content</span></FayeUIProvider>);
    await act(async () => { await Promise.resolve(); });
    expect(root).toHaveAttribute('data-faye-ui-scheme', 'dark');
    expect(values).not.toContain('light');
    observer.disconnect();
    view.unmount();
    window.localStorage.removeItem(key);
    previous === null ? root.removeAttribute('data-faye-ui-scheme') : root.setAttribute('data-faye-ui-scheme', previous);
});
it('avatar overflow uses the actual supplied child count', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<AvatarGroup total={10} max={5}><span>One</span><span>Two</span></AvatarGroup>);
    expect(container).toHaveTextContent('+8');
    expect(container).not.toHaveTextContent('+6');
});
it('table pagination accepts shared label configuration', () => { render(<FayeUIProvider applyToDocument={false} settings={[{ component: 'table-pagination', parts: { root: { pageSizeLabel: 'Page length', nextLabel: 'More rows' } } }]}><TablePagination count={30} page={0} pageSize={10} onPageChange={() => { }} onPageSizeChange={() => { }}/></FayeUIProvider>); expect(screen.getByLabelText('Page length')).toBeInTheDocument(); expect(screen.getByRole('button', { name: 'More rows' })).toBeEnabled(); });
it('fractional read-only rating retains exact form value', () => { render(<form data-testid="form"><Rating label="Score" name="score" defaultValue={2.5} precision={.5} readOnly/></form>); expect(new FormData(screen.getByTestId('form') as HTMLFormElement).get('score')).toBe('2.5'); });
it('image captions can render the numeric value zero', () => { expect(renderToString(<ul><ImageListItem caption={0}>Image</ImageListItem></ul>)).toMatch(/<figcaption[^>]*>(?:<span>)?0(?:<\/span>)?<\/figcaption>/); });

it('media images disable native dragging by default and retain explicit drag opt-in', () => {
    const html = renderToString(<ul><ImageListItem><img alt="Passive art" src="art.svg"/><img alt="Draggable art" src="art.svg" draggable/></ImageListItem></ul>);
    expect(html).toMatch(/alt="Passive art"[^>]*draggable="false"/);
    expect(html).toMatch(/alt="Draggable art"[^>]*draggable="true"/);
});
