import { CircleAlert, CircleCheck, Info, TriangleAlert } from '@fayegram-ai/icons/lucide';
import { Icon } from '@fayegram-ai/core/icon';

/** Shared decorative artwork; the surrounding message supplies the announcement. */
export function StatusGlyph({ tone }: { tone: string }) {
    const artwork = tone === 'success' ? CircleCheck : tone === 'warning' ? TriangleAlert : tone === 'danger' || tone === 'error' ? CircleAlert : Info;
    return <Icon icon={artwork} size="md"/>;
}
