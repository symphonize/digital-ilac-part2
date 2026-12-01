import en from "../messages/en.json";

export type ScreenCode = keyof typeof en.screens;

/** Page address made from the English title, so addresses stay readable. */
export const slugFor = (code: string) =>
  code === "S02" ? "dashboard" : en.screens[code as ScreenCode].toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");

export const codeForSlug = (slug: string) => Object.keys(en.screens).find((c) => c !== "S01" && slugFor(c) === slug);
