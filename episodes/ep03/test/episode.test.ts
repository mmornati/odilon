import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type State, type Step, choices, comboKey, echoed, isTrue, newGame, perform } from '@odilon/engine/core';
import { flatten, type Texts } from '../../../packages/engine/src/i18n.ts';
import { explore } from '../../../packages/engine/src/solver.ts';
import { episode as ep } from '../src/episode.ts';

const load = (f: string) => flatten(JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as Texts);
const fr = load('../locales/fr.json');
const en = load('../locales/en.json');
/** « clé@demi » est ce que l'écho rend de la phrase « clé » : le texte est le même. */
const bare = (k: string) => k.replace(/@.*$/, '');
/** Un rapport par acte : le premier, puis chaque acte suivant depuis son chapitre. */
const acts = ep.acts!.map((a, i) => explore(ep, i ? a : undefined));
const reached = new Set(acts.flatMap((r) => [...r.keys]).map((k) => bare(k.replace(/^note:/, 'note.'))));

/** Toutes les répliques et notes écrites dans l'épisode, atteintes ou non. */
const written = new Set<string>();
const items = new Set<string>();
const scan = (steps: Step[]): void => {
  for (const s of steps) {
    if (typeof s === 'string') written.add(bare(s.slice(s.indexOf(':') + 1)));
    else if ('note' in s) written.add(`note.${s.note}`);
    else if ('give' in s) items.add(s.give);
    else if ('if' in s) { scan(s.then); scan(s.else ?? []); }
    else if ('turn' in s) s.of.forEach(scan);
  }
};
scan(ep.start.script);
for (const c of Object.values(ep.chapters!)) scan(c.script);
for (const s of Object.values(ep.scenes)) for (const h of s.hotspots) { Object.values(h.verbs).forEach(scan); Object.values(h.items).forEach(scan); }
for (const i of Object.values(ep.items)) { scan(i.look); scan(i.use ?? []); }
Object.values(ep.combos).forEach(scan);
for (const d of Object.values(ep.dialogues)) for (const c of d.choices) scan(c.steps);
for (const l of ep.goals!) for (const g of l.goals) for (const k of ['fait', ...g.hints.map(([h]) => h)]) written.add(`but.${l.id}.${g.id}.${k}`);

describe('la partie', () => {
  it('se termine, et ne peut jamais se bloquer', () => {
    for (const [i, r] of acts.entries()) {
      console.log(`${ep.acts![i]} : ${r.states} états, ${r.tried} actions essayées, ${r.solution?.length} actions au plus court`);
      expect(r.solution, ep.acts![i]).not.toBeNull();
      expect(r.stuck, ep.acts![i]).toEqual([]);
    }
  });
  it('répond à toutes les actions possibles', () => expect(acts.flatMap((r) => r.silent)).toEqual([]));
  it('ne contient aucune réplique inatteignable', () => {
    // Les réponses « _ » sont un filet de sécurité : si chaque objet a déjà la sienne, elles peuvent ne pas servir.
    const spare = new Set(Object.values(ep.scenes).flatMap((s) => s.hotspots.flatMap((h) => h.items._)).map((l) => String(l).split(':')[1]));
    // Le dernier but de ces listes est atteint au moment où la liste quitte le carnet.
    const closing = ['but.philomene.rendre.fait', 'but.bruyante.air.fait', 'but.echo.recoller.fait'];
    expect([...written].filter((k) => !reached.has(k) && !spare.has(k) && !closing.includes(k))).toEqual([]);
  });
  it('démarre chaque chapitre dans un état que le joueur peut vraiment atteindre', () => {
    const path: State[] = [newGame(ep).state];
    for (const r of acts) for (const a of r.solution!) path.push(perform(ep, path.at(-1)!, a).state);
    for (const name of Object.keys(ep.chapters!)) {
      const id = ({ scene, flags, items }: State) => JSON.stringify([scene, [...flags].sort(), [...items].sort()]);
      expect(path.map(id), name).toContain(id(newGame(ep, name).state));
    }
  });
  it('ne propose une réplique qu’une fois son sujet découvert', () => {
    // [chapitre, lieu, à qui parler, répliques en attente, ce qui les débloque : une cible à regarder, ou une réplique]
    const cases: [string | undefined, string, string, string[], { look: string } | { say: string }][] = [
      [undefined, 'place', 'mirette', ['vide'], { look: 'boites' }],
      [undefined, 'place', 'mirette', ['nuit'], { look: 'volets' }],
      [undefined, 'place', 'placide2', ['hoquet'], { look: 'compteur' }],
      [undefined, 'conservatoire', 'philomene', ['pile'], { look: 'pile' }],
      [undefined, 'conservatoire', 'philomene', ['volets'], { look: 'volets' }],
      [undefined, 'belvedere', 'placide3', ['discours', 'comment'], { say: 'faire' }],
      ['acte2', 'tintamarre', 'fracasse', ['main'], { look: 'porte_doree' }],
      ['acte2', 'tintamarre', 'tintouin', ['main'], { look: 'porte_doree' }],
      ['acte2', 'clotilde', 'clotilde2', ['couverts'], { look: 'table' }],
      ['acte3', 'place3', 'placide4', ['petit', 'prix'], { say: 'bruit' }],
    ];
    /** Ce que chaque départ suppose déjà fait, pour arriver devant la bonne personne. */
    const before: Record<string, string[]> = { mirette: ['inspecteur'], placide2: ['inspecteur'], philomene: ['inspecteur', 'attendu'], fracasse: ['pouf'], tintouin: ['pouf'], clotilde2: ['porte_ouverte'], placide4: ['cond_c'] };
    for (const [chapter, scene, on, held, by] of cases) {
      const first = newGame(ep, chapter).state;
      const start = { ...first, scene, flags: [...first.flags, ...(before[on] ?? [])], items: [...first.items, ...(on === 'placide3' ? ['ardoise'] : [])] };
      const offered = (from: State) => choices(ep, perform(ep, from, { t: 'verb', on, verb: 'talk' }).state).map((c) => c.id);
      for (const id of held) expect(offered(start), on).not.toContain(id);
      const place = 'look' in by ? Object.entries(ep.scenes).find(([, s]) => s.hotspots.some((h) => h.id === by.look))![0] : scene;
      const after = 'look' in by ? perform(ep, { ...start, scene: place }, { t: 'verb', on: by.look, verb: 'look' }).state
        : perform(ep, { ...start, talk: on }, { t: 'say', choice: by.say }).state;
      expect(offered({ ...after, scene, talk: null }), on).toEqual(expect.arrayContaining(held));
    }
  });
  it('laisse « Votre sœur vous demande pardon » barré jusqu’à ce que ce soit vrai', () => {
    let s = newGame(ep).state;
    for (const [i, r] of acts.entries()) {
      for (const a of r.solution!) s = perform(ep, s, a).state;
      if (i === 0) expect(isTrue(ep, s, 'attendu')).toBe(true);
      // L'écho vient de le dire, bien coupé : ce n'est pas devenu vrai pour autant.
      if (i === 1) expect(isTrue(ep, s, 'pardon')).toBe(false);
    }
    expect(s.done).toBe(true);
    expect(isTrue(ep, s, 'pardon')).toBe(true);
    expect(s.lies.filter((l) => !isTrue(ep, s, l))).toEqual([]);
  });
  it('n’a jamais deux bocaux, ni aucun', () => {
    const jars = (s: State) => s.items.filter((i) => i.startsWith('bocal'));
    for (const [i, r] of acts.entries()) {
      let s = newGame(ep, i ? ep.acts![i] : undefined).state;
      for (const a of [null, ...r.solution!]) {
        if (a) s = perform(ep, s, a).state;
        // Une fois les excuses acceptées, le bocal reste ouvert sur la scène.
        if (!s.flags.includes('pardonne') && !s.done) expect(jars(s), `${ep.acts![i]} ${JSON.stringify(a)}`).toHaveLength(1);
      }
    }
  });
});

describe('l’écho', () => {
  const grids = Object.entries(ep.dialogues).filter(([, d]) => d.grid === 'echo');
  const phrases = grids.flatMap(([id, d]) => [...new Set(d.choices.filter((c) => c.pick).map((c) => c.pick![0]))].map((p) => `choix.${id}.${p}`));
  it('a deux coupes dans chaque phrase, et n’en rend que la fin', () => {
    for (const [lang, texts] of Object.entries({ fr, en })) for (const k of phrases) {
      const raw = texts[k]!, whole = raw.replaceAll('|', '');
      expect(raw.split('|'), `${lang} ${k}`).toHaveLength(3);
      const quart = echoed(raw, 'quart'), demi = echoed(raw, 'demi');
      for (const e of [quart, demi]) expect(whole.toLowerCase().endsWith(e.replace(/^…\s*/, '').toLowerCase()), `${lang} ${k} : ${e}`).toBe(true);
      expect(quart.length).toBeGreaterThan(2);
      // « Bon||jour » : une seule coupe utile, les deux réglages rendent « jour ».
      if (raw.includes('||')) expect(demi).toBe(quart); else expect(demi.length).toBeGreaterThan(quart.length);
    }
  });
  it('ne change rien à la partie tant que le couvercle est mal réglé', () => {
    const acting = (steps: Step[]): boolean => steps.some((s) => typeof s !== 'string' && (['set', 'give', 'lose', 'go', 'act'].some((k) => k in s) || ('if' in s && acting([...s.then, ...(s.else ?? [])])) || ('turn' in s && s.of.some(acting))));
    const open = grids.flatMap(([id, d]) => d.choices.filter((c) => c.pick && acting(c.steps)).map((c) => `${id}.${c.id}`)).sort();
    expect(open).toEqual(['echo_belvedere.pas_demi', 'echo_clotilde.pardon_demi', 'echo_mirette.jour_demi', 'echo_mirette.jour_quart', 'echo_place.vous_demi', 'echo_tintamarre.applaudir_demi']);
  });
  it('a une réponse pour chacune des seize associations de la dispute', () => {
    const { choices: all } = ep.dialogues.recoller!;
    expect(new Set(all.filter((c) => c.pick).map((c) => c.pick!.join('+'))).size).toBe(16);
    for (const c of all) expect(c.steps.some((s) => typeof s === 'string' || 'if' in s), c.id).toBe(true);
  });
});

describe('les textes', () => {
  it('existent pour tout ce que le jeu peut afficher', () => {
    const need = [...written];
    for (const i of Object.keys(ep.items)) need.push(`objet.${i}`, ...(ep.items[i]!.use ? [`usage.${i}`] : []));
    for (const l of ep.goals!) need.push(`but.${l.id}.titre`, ...l.goals.map((g) => `but.${l.id}.${g.id}.nom`));
    for (const l of Object.keys(ep.lies)) need.push(`mensonge.${l}.dit`, `mensonge.${l}.faux`, `mensonge.${l}.vrai`);
    for (const [d, x] of Object.entries(ep.dialogues)) {
      for (const c of x.choices) need.push(...(!c.pick ? [`choix.${d}.${c.id}`] : x.grid === 'echo' ? [`choix.${d}.${c.pick[0]}`] : c.pick.map((p) => `choix.${d}.${p}`)));
      if (x.grid === 'paires') need.push(...['titre', 'debuts', 'fins', 'coller'].map((k) => `choix.${d}.${k}`));
    }
    for (const s of Object.values(ep.scenes)) need.push(...s.hotspots.map((h) => `cible.${h.id}`), ...s.labels.map((l) => l.key));
    for (const [id, s] of Object.entries(ep.scenes)) need.push(`lieu.${s.art ?? id}`);
    for (const w of Object.keys(ep.speakers)) need.push(`qui.${w}`);
    for (const a of ep.acts!) need.push(`acte.${a}.menu`);
    expect(need.filter((k) => !fr[k])).toEqual([]);
  });
  it('sont tous utilisés', () => {
    const used = new Set(written);
    for (const s of Object.values(ep.scenes)) s.labels.forEach((l) => used.add(l.key));
    const auto = /^(titre|fin|acte|qui|cible|verbe|objet|usage|choix|mensonge|lieu|but)\./;
    expect(Object.keys(fr).filter((k) => !auto.test(k) && !used.has(k))).toEqual([]);
  });
  it('ont les mêmes clés dans toutes les langues', () => {
    for (const dir of ['../locales/', '../../../packages/engine/locales/']) {
      const ref = Object.keys(load(`${dir}fr.json`)).sort();
      for (const f of readdirSync(new URL(dir, import.meta.url))) expect(Object.keys(load(dir + f)).sort(), f).toEqual(ref);
    }
  });
});

describe('les données', () => {
  it('n’utilisent que des objets déclarés', () => {
    const known = Object.keys(ep.items);
    expect([...items, ...ep.start.items].filter((i) => !known.includes(i))).toEqual([]);
    for (const s of Object.values(ep.scenes)) for (const h of s.hotspots) expect(Object.keys(h.items).filter((i) => i !== '_' && !known.includes(i))).toEqual([]);
  });
  it('ont un décor dessiné pour chaque lieu', () => {
    const files = readdirSync(new URL('../assets/scenes/hd/', import.meta.url));
    for (const [id, s] of Object.entries(ep.scenes)) expect(files, id).toContain(`${s.art ?? id}-decor.avif`);
  });
  it('ont des combinaisons bien rangées et une réponse par défaut par objet', () => {
    for (const k of Object.keys(ep.combos)) if (!k.endsWith('+_')) { const [a, b] = k.split('+'); expect(k).toBe(comboKey(a!, b!)); }
    for (const i of Object.keys(ep.items)) expect(ep.combos[`${i}+_`], i).toBeDefined();
  });
});
