import type { CompiledSheet } from '@fayegram-ai/contracts';
import './editor.css';
/** Show which customization rules produced a component sheet's CSS. */
export function SheetInspector({ sheet }: {
    sheet: CompiledSheet;
}) { return <section className="faye-ui-sheet-inspector" aria-label="Customization provenance"><h3>{sheet.profile.component} · {sheet.profile.id}</h3><dl>{Object.entries(sheet.provenance).map(([id, source]) => <div key={id}><dt>{id}</dt><dd><code dir="ltr">{source}</code></dd></div>)}</dl><details><summary>Emitted stylesheet</summary><pre role="region" dir="ltr" tabIndex={0} aria-label="Emitted stylesheet">{sheet.css}</pre></details></section>; }
