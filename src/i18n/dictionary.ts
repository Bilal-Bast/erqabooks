import en from "./dictionaries/en.json";

export type Dictionary = typeof en;

/** Replace {name} placeholders in a translated string. */
export function fmt(template: string, vars: Record<string, string | number> = {}) {
  return template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
