import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type State, type Step, choices, comboKey, isTrue, newGame, perform } from '@odilon/engine/core';
import { flatten, type Texts } from '../../../packages/engine/src/i18n.ts';
import { explore } from '../../../packages/engine/src/solver.ts';
import { episode as ep } from '../src/episode.ts';

const load = (f: string) => flatten(JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as Texts);
const fr = load('../locales/fr.json');
const en = load('../locales/en.json');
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
    // Le dernier but de ces listes est atteint au moment où la liste quitte le carnet.
    const closing = ['but.monter.range.fait', 'but.valise.rendre.fait', 'but.preuves.controle.fait', 'but.terminus.taire.fait'];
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
    // [chapitre, lieu, à qui parler, répliques en attente, ce qu'il faut avoir appris]
    const cases: [string | undefined, string, string, string[], string[]][] = [
      [undefined, 'wagon6', 'hortense', ['ceinture'], ['plastique']],
      [undefined, 'wagon6', 'tampon', ['etiquette'], ['ind_vingt']],
      [undefined, 'couloir', 'aiguillon2', ['savon'], ['ind_violette']],
      ['acte2', 'wagon7', 'sanzavis', ['controleur'], ['nuit']],
      ['acte2', 'couloir_nuit', 'aiguillon3', ['article'], ['article']],
      ['acte2', 'couloir_nuit', 'aiguillon3', ['controle'], ['article', 'en_regle']],
      ['acte2', 'wagon6_nuit', 'hortense2', ['donner'], ['deux_billets']],
      ['acte2', 'wagon6_nuit', 'tampon2', ['certifier'], ['deux_billets']],
      ['acte3', 'toit_vide', 'berthe3', ['chaine'], ['reserve']],
      ['acte3', 'toit_vide', 'berthe3', ['dire'], ['attend']],
      ['acte3', 'locomotive', 'aiguillon4', ['signer', 'boite'], ['ouverte']],
      ['acte3', 'locomotive', 'aiguillon4', ['tirer'], ['ouverte', 'regle']],
      ['acte3', 'wagon7_fin', 'tampon3', ['service'], ['service']],
    ];
    for (const [chapter, scene, on, held, learnt] of cases) {
      const first = { ...newGame(ep, chapter).state, scene };
      const start = on === 'tampon3' ? { ...first, items: [...first.items, 'amende'] } : first;
      const offered = (from: State) => choices(ep, perform(ep, from, on === 'tampon3' ? { t: 'item', item: 'amende', on } : { t: 'verb', on, verb: 'talk' }).state).map((c) => c.id);
      for (const id of held) expect(offered(start), on).not.toContain(id);
      expect(offered({ ...start, flags: [...start.flags, ...learnt] }), on).toEqual(expect.arrayContaining(held));
    }
  });
  it('rend vrais trois mensonges, et laisse les trois autres barrés jusqu’au bout', () => {
    let s = newGame(ep).state;
    for (const [i, r] of acts.entries()) {
      for (const a of r.solution!) s = perform(ep, s, a).state;
      if (i === 0) expect(isTrue(ep, s, 'bagage')).toBe(true);
      if (i === 1) { expect(isTrue(ep, s, 'billet')).toBe(true); expect(isTrue(ep, s, 'attend')).toBe(false); }
    }
    expect(s.done).toBe(true);
    expect(isTrue(ep, s, 'attend')).toBe(true);
    for (const l of ['personne', 'pleure', 'train']) expect(isTrue(ep, s, l), l).toBe(false);
  });
  it('laisse revenir du mauvais quai', () => {
    const s = perform(ep, { ...newGame(ep, 'acte3').state, scene: 'arret', talk: 'portes' }, { t: 'say', choice: 'gauche' }).state;
    expect([s.scene, s.done]).toEqual(['gauche', false]);
    const back = perform(ep, { ...s, talk: null }, { t: 'verb', on: 'remonter', verb: 'use' }).state;
    expect(choices(ep, back).map((c) => c.id)).toEqual(['gauche', 'droite']);
  });
  it('garde la valise à côté d’Odilon dans tous les lieux du voyage', () => {
    const ends = ['arret', 'gauche', 'terminus'];
    for (const [id, s] of Object.entries(ep.scenes)) if (!ends.includes(id)) expect(s.hotspots.some((h) => h.id === 'valise'), id).toBe(true);
  });
});

describe('les détails de trop', () => {
  const denials = Object.entries(ep.dialogues).filter(([, d]) => d.grid === 'morceaux');
  it('recollent, morceau par morceau, la phrase que le passager vient de dire', () => {
    expect(denials).toHaveLength(6);
    for (const [lang, texts] of Object.entries({ fr, en })) for (const [id, d] of denials) {
      expect(d.choices.map((c) => texts[`choix.${id}.${c.id}`]).join(' '), `${lang} ${id}`).toBe(texts[`nie.${id.replace('_nie', '')}`]);
    }
  });
  it('ne débloquent rien tant qu’on n’a pas vu de quoi les comprendre', () => {
    const early: [string | undefined, string, string, string][] = [
      [undefined, 'wagon6', 'hortense_nie', 'feuille'], [undefined, 'wagon6', 'tampon_nie', 'inquietude'], [undefined, 'couloir', 'roupillon_nie', 'monter'], [undefined, 'couloir', 'aiguillon_nie', 'ceinture'],
      ['acte2', 'wagon7', 'sanzavis_nie', 'bols'], ['acte3', 'toit_vide', 'berthe_nie', 'gants'],
    ];
    for (const [chapter, scene, talk, choice] of early) {
      const start = { ...newGame(ep, chapter).state, scene, talk };
      const after = perform(ep, start, { t: 'say', choice }).state;
      expect([after.flags, after.items], talk).toEqual([start.flags, start.items]);
      expect(after.notes.length, talk).toBe(start.notes.length + 1);
    }
  });
  it('ont une réponse pour chaque association de la chaîne et du plan', () => {
    for (const [id, n] of [['chaine', 25], ['plan', 8]] as const) {
      const all = ep.dialogues[id]!.choices;
      expect(new Set(all.map((c) => c.pick!.join('+'))).size).toBe(n);
      for (const c of all) expect(c.steps.length, c.id).toBeGreaterThan(0);
    }
  });
});

describe('les textes', () => {
  it('existent pour tout ce que le jeu peut afficher', () => {
    const need = [...written];
    for (const i of Object.keys(ep.items)) need.push(`objet.${i}`, ...(ep.items[i]!.use ? [`usage.${i}`] : []));
    for (const l of ep.goals!) need.push(`but.${l.id}.titre`, ...l.goals.map((g) => `but.${l.id}.${g.id}.nom`));
    for (const l of Object.keys(ep.lies)) need.push(`mensonge.${l}.dit`, `mensonge.${l}.faux`, `mensonge.${l}.vrai`);
    for (const [d, x] of Object.entries(ep.dialogues)) {
      for (const c of x.choices) need.push(...(!c.pick ? [`choix.${d}.${c.id}`] : c.pick.map((p) => `choix.${d}.${p}`)));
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
