// Mirrors admin/src/lib/sections.ts and app/src/lib/sections.ts exactly —
// this is the shape authors save lesson content in.
export type HookSection = { type: "hook"; text: string };
export type ContentSection = { type: "content"; heading?: string; text: string };
export type ImageSection = { type: "image"; url: string; caption?: string };
export type ExampleSection = { type: "example"; text: string };
export type KeyPointsSection = { type: "key_points"; items: string[] };

export type Section = HookSection | ContentSection | ImageSection | ExampleSection | KeyPointsSection;
