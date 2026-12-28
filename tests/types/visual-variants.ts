import type { VisualVariant, VisualVariants } from '@fayegram-ai/faye-ui/contracts/visual-variants';
declare module '@fayegram-ai/faye-ui/contracts/visual-variants' {
    interface ComponentVariantOverrides {
        'button.tone': 'brand';
        'dialog.emphasis': 'quiet' | 'prominent';
    }
}
const tone: VisualVariant<'button', 'tone'> = 'brand';
const dialog: VisualVariants<'dialog'> = { emphasis: 'quiet', size: 'md' };
// @ts-expect-error Unknown literal is not implicitly accepted.
const invalidTone: VisualVariant<'button', 'tone'> = 'typo';
// @ts-expect-error Unknown axis is not part of this component's public contract.
const invalidAxis: VisualVariants<'dialog'> = { imaginary: 'x' };
// @ts-expect-error Valid axis, invalid size.
const invalidSize: VisualVariants<'button'> = { size: 'enormous' };
void [tone, dialog, invalidTone, invalidAxis, invalidSize];
