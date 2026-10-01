import type { TokenContract } from '@faye-ui/contracts';
export const contract = {
    "color.canvas": {
        "type": "color",
        "description": "color canvas",
        "runtime": true
    },
    "color.surface": {
        "type": "color",
        "description": "color surface",
        "runtime": true
    },
    "color.raised": {
        "type": "color",
        "description": "color raised",
        "runtime": true
    },
    "color.subtle": {
        "type": "color",
        "description": "color subtle",
        "runtime": true
    },
    "color.hover": {
        "type": "color",
        "description": "color hover",
        "runtime": true
    },
    "color.pressed": {
        "type": "color",
        "description": "color pressed",
        "runtime": true
    },
    "color.text": {
        "type": "color",
        "description": "color text",
        "runtime": true
    },
    "color.muted": {
        "type": "color",
        "description": "color muted",
        "runtime": true
    },
    "color.faint": {
        "type": "color",
        "description": "color faint",
        "runtime": true
    },
    "color.border": {
        "type": "color",
        "description": "color border",
        "runtime": true
    },
    "color.border-strong": {
        "type": "color",
        "description": "color border strong",
        "runtime": true
    },
    "color.accent": {
        "type": "color",
        "description": "color accent",
        "runtime": true
    },
    "color.accent-hover": {
        "type": "color",
        "description": "color accent hover",
        "runtime": true
    },
    "color.accent-soft": {
        "type": "color",
        "description": "color accent soft",
        "runtime": true
    },
    "color.on-accent": {
        "type": "color",
        "description": "color on accent",
        "runtime": true
    },
    "color.focus": {
        "type": "color",
        "description": "color focus",
        "runtime": true
    },
    "color.danger": {
        "type": "color",
        "description": "color danger",
        "runtime": true
    },
    "color.danger-soft": {
        "type": "color",
        "description": "color danger soft",
        "runtime": true
    },
    "color.success": {
        "type": "color",
        "description": "color success",
        "runtime": true
    },
    "color.success-soft": {
        "type": "color",
        "description": "color success soft",
        "runtime": true
    },
    "color.warning": {
        "type": "color",
        "description": "color warning",
        "runtime": true
    },
    "color.warning-soft": {
        "type": "color",
        "description": "color warning soft",
        "runtime": true
    },
    "color.info": {
        "type": "color",
        "description": "color info",
        "runtime": true
    },
    "color.info-soft": {
        "type": "color",
        "description": "color info soft",
        "runtime": true
    },
    "color.backdrop": {
        "type": "color",
        "description": "color backdrop",
        "runtime": true
    },
    "font.body": {
        "type": "fontFamily",
        "description": "font body",
        "runtime": true
    },
    "font.mono": {
        "type": "fontFamily",
        "description": "font mono",
        "runtime": true
    },
    "font.size-xs": {
        "type": "length",
        "description": "font size xs",
        "runtime": true
    },
    "font.size-sm": {
        "type": "length",
        "description": "font size sm",
        "runtime": true
    },
    "font.size-md": {
        "type": "length",
        "description": "font size md",
        "runtime": true
    },
    "font.size-lg": {
        "type": "length",
        "description": "font size lg",
        "runtime": true
    },
    "font.size-xl": {
        "type": "length",
        "description": "font size xl",
        "runtime": true
    },
    "font.size-2xl": {
        "type": "length",
        "description": "font size 2xl",
        "runtime": true
    },
    "font.size-3xl": {
        "type": "length",
        "description": "font size 3xl",
        "runtime": true
    },
    "font.size-4xl": {
        "type": "length",
        "description": "font size 4xl",
        "runtime": true
    },
    "font.weight-normal": {
        "type": "fontWeight",
        "description": "font weight normal",
        "runtime": true
    },
    "font.weight-medium": {
        "type": "fontWeight",
        "description": "font weight medium",
        "runtime": true
    },
    "font.weight-semibold": {
        "type": "fontWeight",
        "description": "font weight semibold",
        "runtime": true
    },
    "line.tight": {
        "type": "number",
        "description": "line tight",
        "runtime": true
    },
    "line.normal": {
        "type": "number",
        "description": "line normal",
        "runtime": true
    },
    "line.relaxed": {
        "type": "number",
        "description": "line relaxed",
        "runtime": true
    },
    "radius.none": {
        "type": "length",
        "description": "radius none",
        "runtime": true
    },
    "radius.sm": {
        "type": "length",
        "description": "radius sm",
        "runtime": true
    },
    "radius.control": {
        "type": "length",
        "description": "radius control",
        "runtime": true
    },
    "radius.panel": {
        "type": "length",
        "description": "radius panel",
        "runtime": true
    },
    "radius.overlay": {
        "type": "length",
        "description": "radius overlay",
        "runtime": true
    },
    "radius.full": {
        "type": "length",
        "description": "radius full",
        "runtime": true
    },
    "border.width": {
        "type": "length",
        "description": "border width",
        "runtime": true
    },
    "focus.width": {
        "type": "length",
        "description": "focus width",
        "runtime": true
    },
    "focus.offset": {
        "type": "length",
        "description": "focus offset",
        "runtime": true
    },
    "control.xs": {
        "type": "length",
        "description": "control xs",
        "runtime": true
    },
    "control.sm": {
        "type": "length",
        "description": "control sm",
        "runtime": true
    },
    "control.md": {
        "type": "length",
        "description": "control md",
        "runtime": true
    },
    "control.lg": {
        "type": "length",
        "description": "control lg",
        "runtime": true
    },
    "control.icon": {
        "type": "length",
        "description": "control icon",
        "runtime": true
    },
    "control.indicator": {
        "type": "length",
        "description": "control indicator",
        "runtime": true
    },
    "shadow.none": {
        "type": "shadow",
        "description": "shadow none",
        "runtime": true
    },
    "shadow.overlay": {
        "type": "shadow",
        "description": "shadow overlay",
        "runtime": true
    },
    "motion.fast": {
        "type": "duration",
        "description": "motion fast",
        "runtime": true
    },
    "motion.normal": {
        "type": "duration",
        "description": "motion normal",
        "runtime": true
    },
    "motion.slow": {
        "type": "duration",
        "description": "motion slow",
        "runtime": true
    },
    "motion.ease": {
        "type": "easing",
        "description": "motion ease",
        "runtime": true
    },
    "z.dropdown": {
        "type": "number",
        "description": "z dropdown",
        "runtime": true
    },
    "z.sticky": {
        "type": "number",
        "description": "z sticky",
        "runtime": true
    },
    "z.modal": {
        "type": "number",
        "description": "z modal",
        "runtime": true
    },
    "z.toast": {
        "type": "number",
        "description": "z toast",
        "runtime": true
    },
    "z.tooltip": {
        "type": "number",
        "description": "z tooltip",
        "runtime": true
    },
    "layout.reading": {
        "type": "length",
        "description": "layout reading",
        "runtime": true
    },
    "layout.content": {
        "type": "length",
        "description": "layout content",
        "runtime": true
    },
    "layout.sidebar": {
        "type": "length",
        "description": "layout sidebar",
        "runtime": true
    },
    "layout.gutter": {
        "type": "length",
        "description": "layout gutter",
        "runtime": true
    },
    "space.0": {
        "type": "length",
        "description": "space 0",
        "runtime": true
    },
    "space.1": {
        "type": "length",
        "description": "space 1",
        "runtime": true
    },
    "space.2": {
        "type": "length",
        "description": "space 2",
        "runtime": true
    },
    "space.3": {
        "type": "length",
        "description": "space 3",
        "runtime": true
    },
    "space.4": {
        "type": "length",
        "description": "space 4",
        "runtime": true
    },
    "space.5": {
        "type": "length",
        "description": "space 5",
        "runtime": true
    },
    "space.6": {
        "type": "length",
        "description": "space 6",
        "runtime": true
    },
    "space.8": {
        "type": "length",
        "description": "space 8",
        "runtime": true
    },
    "space.10": {
        "type": "length",
        "description": "space 10",
        "runtime": true
    },
    "space.12": {
        "type": "length",
        "description": "space 12",
        "runtime": true
    },
    "space.16": {
        "type": "length",
        "description": "space 16",
        "runtime": true
    },
    "space.20": {
        "type": "length",
        "description": "space 20",
        "runtime": true
    },
    "space.24": {
        "type": "length",
        "description": "space 24",
        "runtime": true
    },
    "space.half": {
        "type": "length",
        "description": "space half",
        "runtime": true
    }
} as const satisfies TokenContract;
export type TokenName = keyof typeof contract;
