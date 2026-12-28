import '@testing-library/jest-dom/vitest';
import { vi, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
afterEach(cleanup);
Object.defineProperty(window, 'matchMedia', { writable: true, value: vi.fn().mockImplementation(query => ({ matches: false, media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() })) });
class ResizeObserverStub {
    observe() { }
    unobserve() { }
    disconnect() { }
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);
// Browser tests exercise layout with a real ResizeObserver.

// jsdom has no viewport scrolling. Supply the window method used by overlays.
Object.defineProperty(window, 'scrollTo', { configurable: true, writable: true, value: vi.fn() });
