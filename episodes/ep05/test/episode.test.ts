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
    const closing = ['but.plainte.geant.fait', 'but.demandes.createur.fait', 'but.retour.phrase.fait', 'but.page.lire.fait', 'but.midi.entrer.fait'];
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
      [undefined, 'cour', 'boite', ['ouvrir'], ['noeud']],
      [undefined, 'rature', 'paulette', ['geant', 'matin', 'chaise', 'dernier'], ['guichet']],
      [undefined, 'rature', 'paulette', ['recu', 'manger'], ['geant_ok']],
      [undefined, 'rature', 'paulette', ['createur'], ['geant_ok', 'place', 'mont']],
      [undefined, 'atelier', 'theodule', ['vallee'], ['pouce']],
      [undefined, 'atelier', 'theodule', ['presque'], ['bulletin']],
      ['acte2', 'atelier2', 'theodule', ['girafes'], ['pluie']],
      ['acte2', 'atelier2', 'theodule', ['cachee'], ['cachee']],
      ['acte2', 'atelier2', 'theodule', ['venir'], ['peur']],
      ['acte2', 'atelier2', 'theodule', ['invite'], ['peur', 'invite']],
      ['acte2', 'atelier2', 'theodule', ['casquette'], ['hesite']],
      ['acte2', 'magasin2', 'vrac', ['goutte'], ['soif']],
      ['acte2', 'rature2', 'paulette', ['tour'], ['tour']],
      ['acte2', 'rature2', 'paulette', ['oublies'], ['peur']],
      ['acte2', 'girafes', 'germaine', ['poireaux'], ['poireaux']],
      ['acte2', 'girafes', 'germaine', ['boire'], ['lac']],
      ['acte2', 'port', 'pecheur', ['ronde', 'registre'], ['coins']],
      ['acte2', 'observatoire', 'virgule', ['monsieur'], ['gomme_sue']],
      ['acte3', 'rature3', 'paulette', ['sourde'], ['sourd']],
      ['acte3', 'magasin3', 'vrac', ['cornet'], ['sourd']],
      ['acte3', 'jury', 'parangon', ['ecouter'], ['cornet_mis', 'choeur']],
      ['acte3', 'jury', 'theodule', ['gomme'], ['sorti', 'nom_dit']],
    ];
    for (const [chapter, scene, on, held, learnt] of cases) {
      const start = { ...newGame(ep, chapter).state, scene, flags: [...newGame(ep, chapter).state.flags, ...learnt.filter((f) => f === 'sorti')] };
      // Le premier bonjour passe avant les répliques.
      const offered = (from: State) => {
        let s = from;
        for (let n = 0; n < 3 && !s.talk; n++) s = perform(ep, s, { t: 'verb', on, verb: 'talk' }).state;
        return choices(ep, s).map((c) => c.id);
      };
      for (const id of held) expect(offered(start), on).not.toContain(id);
      expect(offered({ ...start, flags: [...start.flags, ...learnt] }), on).toEqual(expect.arrayContaining(held));
    }
  });
  it('rend vrais trois mensonges, et laisse « Cela ne me regarde pas » barré jusqu’au bout', () => {
    let s = newGame(ep).state;
    const vrais = [['geant'], ['geant', 'oublies'], ['geant', 'oublies', 'termine']];
    for (const [i, r] of acts.entries()) {
      for (const a of r.solution!) s = perform(ep, s, a).state;
      expect(Object.keys(ep.lies).filter((l) => isTrue(ep, s, l)).sort(), ep.acts![i]).toEqual(vrais[i]);
    }
    expect(s.done).toBe(true);
    expect(isTrue(ep, s, 'regarde')).toBe(false);
  });
});

describe('la lorgnette', () => {
  const planetes = ['planete', 'planete2', 'planete3'];
  it('ressort au-dessus de la planète depuis chaque petit lieu', () => {
    const petits: [string | undefined, string, string[]][] = [[undefined, 'planete', ['rature', 'bord']], ['acte2', 'planete2', ['rature2', 'girafes', 'port', 'observatoire']], ['acte3', 'planete3', ['rature3', 'observatoire3']]];
    for (const [chapter, big, small] of petits) for (const scene of small) {
      const from = { ...newGame(ep, chapter).state, scene };
      const s = perform(ep, { ...from, items: [...new Set([...from.items, 'lorgnette'])] }, { t: 'use', item: 'lorgnette' }).state;
      expect(s.scene, scene).toBe(big);
    }
  });
  it('donne une réponse à chaque objet posé à chaque endroit de la planète', () => {
    for (const p of planetes) for (const h of ep.scenes[p]!.hotspots) for (const i of Object.keys(ep.items)) {
      const steps = h.items[i] ?? h.items._!;
      expect(steps.length, `${p} ${h.id} ${i}`).toBeGreaterThan(0);
      for (const s of steps) if (typeof s === 'string') { const k = s.slice(s.indexOf(':') + 1); expect([fr[k], en[k]].every(Boolean), k).toBe(true); }
    }
  });
  it('garde sur la planète les traces des actes précédents', () => {
    for (const c of ['acte2', 'acte3']) expect(newGame(ep, c).state.flags, c).toEqual(expect.arrayContaining(['mont', 'place']));
    expect(newGame(ep, 'acte3').state.flags).toContain('lac');
  });
});

describe('les phrases à recoller', () => {
  it('ont une réponse pour chaque association', () => {
    for (const id of ['temoins', 'recu']) {
      const all = ep.dialogues[id]!.choices;
      expect(new Set(all.map((c) => c.pick!.join('+'))).size, id).toBe(9);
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
