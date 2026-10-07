/** Semantic typography roles. A visual role never selects the HTML element. */
export const typographyRoles = ["display", "heading-1", "heading-2", "heading-3", "heading-4", "heading-5", "heading-6", "body", "body-large", "caption", "label", "overline", "code"] as const;
export type TypographyRole = typeof typographyRoles[number];
