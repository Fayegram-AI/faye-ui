# Faye UI 0.1.2

Release notes for `@fayegram-ai/faye-ui@0.1.2`.

## Component improvements

- Accordion titles remain vertically centered in touch-sized and custom-height triggers. Indicators stay aligned with the first line of wrapped text.
- Standalone touch controls preserve larger theme sizes while retaining a 44 px minimum. Inline controls keep their compact sizing.
- Autocomplete, Combobox and Select support attached and detached popups with automatic spacing. Attached popups meet the control. Detached popups add 6 px of separation.
- `Combobox.Arrow` and `Select.Arrow` provide optional popup arrows with automatic clearance. Picker positioning supports transformed containers.
- Picker touch cancellation and subsequent pointer interactions behave consistently.
- JSON, CSS and token syntax in the theme editor remain readable in right-to-left layouts. Long inspector output stays within a named region that supports keyboard scrolling.

## Upgrade guidance

Use `variants={{ attachment: 'detached' }}` on a picker Positioner when the design calls for a gap. The default attached mode meets the input, input group or trigger boundary. Automatic spacing accounts for an optional arrow. A numeric `sideOffset` continues to specify the exact control-to-popup distance.

Review application-specific spacing overrides around accordion triggers and picker popups when upgrading.

## Requirements

- Node.js: `>=22.12`
- React and React DOM: `^19.3.0`
- Next.js, when used: `^16.4.2` (optional peer dependency)
