import type { CompiledSheet } from '@fayegram-ai/contracts';
/** Show which customization rules produced a component sheet's CSS. */
export function SheetInspector({ sheet }: {
    sheet: CompiledSheet;
}) { return <section aria-label="Customization provenance"><h3>{sheet.profile.component} · {sheet.profile.id}</h3><dl>{Object.entries(sheet.provenance).map(([id, source]) => <div key={id}><dt>{id}</dt><dd><code>{source}</code></dd></div>)}</dl><details><summary>Emitted stylesheet</summary><pre>{sheet.css}</pre></details></section>; }
