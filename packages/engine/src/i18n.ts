import { type Lid, echoed } from './core.ts';

/** Un fichier par langue. La première langue de la liste sert de secours si une phrase manque. */
export type Texts = { [key: string]: string | Texts };
export type Locales = Record<string, Texts>;

export function flatten(t: Texts, prefix = ''): Record<string, string> {
  return Object.entries(t).reduce<Record<string, string>>((out, [k, v]) => {
    if (typeof v === 'string') out[prefix + k] = v;
    else Object.assign(out, flatten(v, `${prefix}${k}.`));
    return out;
  }, {});
}

export class I18n {
  readonly langs: string[];
  lang: string;
  private tables: Record<string, Record<string, string>>;
  constructor(locales: Locales, readonly fallback: string, wanted: readonly string[] = []) {
    this.tables = Object.fromEntries(Object.entries(locales).map(([l, t]) => [l, flatten(t)]));
    this.langs = [fallback, ...Object.keys(locales).filter((l) => l !== fallback).sort()];
    // Un navigateur dans une langue inconnue du jeu : l’anglais a plus de chances d’être compris.
    this.lang = wanted.map((w) => w.slice(0, 2).toLowerCase()).find((w) => w in this.tables) ?? (wanted.length && 'en' in this.tables ? 'en' : fallback);
  }
  has(key: string): boolean { return key in this.tables[this.fallback]!; }
  /** Le texte tel qu’il est écrit dans le fichier, coupes comprises. */
  raw(key: string): string { return this.tables[this.lang]![key] ?? this.tables[this.fallback]![key] ?? `[${key}]`; }
  /** « clé@demi » : la phrase telle que l’écho la rend. « clé@note », « clé@mot » : un texte à part, écrit tel quel dans le fichier. */
  t(key: string, vars: Record<string, string> = {}): string {
    const [name, lid] = key.split('@') as [string, Lid?];
    const s = lid && !this.has(key) ? echoed(this.raw(name), lid) : this.raw(this.has(key) ? key : name).replaceAll('|', '');
    // Un guillemet, un « ? » ou un numéro ne part jamais seul à la ligne.
    return s.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '').replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1').replace(/\b(n°|No\.) (?=\d)/g, '$1\u00a0');
  }
}
