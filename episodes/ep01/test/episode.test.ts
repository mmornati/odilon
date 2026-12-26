import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type State, type Step, choices, comboKey, newGame, perform } from '@odilon/engine/core';
import { flatten, type Texts } from '../../../packages/engine/src/i18n.ts';
import { explore } from '../../../packages/engine/src/solver.ts';
import { episode as ep } from '../src/episode.ts';

const load = (f: string) => flatten(JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as Texts);
const fr = load('../locales/fr.json');
/** Un rapport par acte : le premier, puis chaque acte suivant depuis son chapitre. */
const acts = ep.acts!.map((a, i) => explore(ep, i ? a : undefined));
const reached = new Set(acts.flatMap((r) => [...r.keys]).map((k) => k.replace(/^note:/, 'note.')));

/** Toutes les répliques et notes écrites dans l'épisode, atteintes ou non. */
const written = new Set<string>();
const items = new Set<string>();
const scan = (steps: Step[]): void => {
  for (const s of steps) {
    if (typeof s === 'string') written.add(s.slice(s.indexOf(':') + 1));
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
    expect([...written].filter((k) => !reached.has(k) && !spare.has(k))).toEqual([]);
  });
  it('démarre chaque chapitre dans un état que le joueur peut vraiment atteindre', () => {
    const path: State[] = [newGame(ep).state];
    for (const r of acts) for (const a of r.solution!) path.push(perform(ep, path.at(-1)!, a).state);
    for (const name of Object.keys(ep.chapters!)) {
      const id = ({ scene, flags, items }: State) => JSON.stringify([scene, [...flags].sort(), [...items].sort()]);
      expect(path.map(id), name).toContain(id(newGame(ep, name).state));
    }
  });
  it('ne donne la clé du beffroi que pour une harpe juste et une promesse vraie', () => {
    let s = newGame(ep, 'village').state;
    s = perform(ep, s, { t: 'verb', on: 'maire', verb: 'talk' }).state;
    for (const choice of ['cle', 'harpe', 'sonner']) s = perform(ep, s, { t: 'say', choice }).state;
    expect(s.lies).toEqual(expect.arrayContaining(['harpe', 'sonner']));
    expect(s.items).not.toContain('cle');
  });
  it('ne propose une réplique qu’une fois son sujet découvert', () => {
    // [chapitre, lieu, à qui parler, répliques en attente, ce qui les débloque : une cible à regarder, ou une réplique]
    const cases: [string | undefined, string, string, string[], { look: string } | { say: string }][] = [
      [undefined, 'porte', 'barnabe', ['accordeur', 'preuve'], { say: 'attendez' }],
      ['village', 'place', 'maire', ['sonner'], { say: 'cle' }],
      ['acte2', 'poste', 'philibert2', ['carte', 'perdue'], { look: 'casiers' }],
      ['acte2', 'mairie', 'maire2', ['droit'], { look: 'courrier' }],
      ['acte3', 'mairie3', 'maire5', ['lunettes'], { look: 'contrat' }],
    ];
    for (const [chapter, scene, on, held, by] of cases) {
      const start = { ...newGame(ep, chapter).state, scene };
      const offered = (from: State) => choices(ep, perform(ep, from, { t: 'verb', on, verb: 'talk' }).state).map((c) => c.id);
      for (const id of held) expect(offered(start), on).not.toContain(id);
      const place = 'look' in by ? Object.entries(ep.scenes).find(([, s]) => s.hotspots.some((h) => h.id === by.look))![0] : scene;
      const after = 'look' in by ? perform(ep, { ...start, scene: place }, { t: 'verb', on: by.look, verb: 'look' }).state
        : perform(ep, perform(ep, start, { t: 'verb', on, verb: 'talk' }).state, { t: 'say', choice: by.say }).state;
      expect(offered({ ...after, scene, talk: null }), on).toEqual(expect.arrayContaining(held));
    }
  });
  it('n’ouvre pas la porte à un menteur', () => {
    let s = newGame(ep).state;
    for (const on of ['village', 'barnabe']) s = perform(ep, s, { t: 'verb', on, verb: on === 'village' ? 'use' : 'talk' }).state;
    for (const choice of ['attendez', 'accordeur']) s = perform(ep, s, { t: 'say', choice }).state;
    expect(s.lies).toEqual(['accordeur']);
    expect(s.flags).not.toContain('attendu');
  });
});

describe('les textes', () => {
  it('existent pour tout ce que le jeu peut afficher', () => {
    const need = [...written];
    for (const i of Object.keys(ep.items)) need.push(`objet.${i}`, ...(ep.items[i]!.use ? [`usage.${i}`] : []));
    for (const l of ep.goals!) need.push(`but.${l.id}.titre`, ...l.goals.map((g) => `but.${l.id}.${g.id}.nom`));
    for (const l of Object.keys(ep.lies)) need.push(`mensonge.${l}.dit`, `mensonge.${l}.faux`, `mensonge.${l}.vrai`);
    for (const [d, x] of Object.entries(ep.dialogues)) for (const c of x.choices) need.push(`choix.${d}.${c.id}`);
    for (const s of Object.values(ep.scenes)) need.push(...s.hotspots.map((h) => `cible.${h.id}`), ...s.labels.map((l) => l.key));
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
