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
    const closing = ['but.ville.inscrire.fait', 'but.retrouver.rendre.fait', 'but.preuve.montrer.fait', 'but.croire.suivre.fait', 'but.demi.bloquer.fait', 'but.preparer.temoin.fait', 'but.phrase.dire.fait', 'but.rendre.rendre.fait'];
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
    const reveillee = ['housse', 'branchee'];
    const cases: [string | undefined, string, string, string[], string[]][] = [
      [undefined, 'promenade', 'craque', ['leonie', 'gagner'], ['inscrit']],
      [undefined, 'promenade', 'curiste', ['heure'], ['horloge']],
      [undefined, 'promenade', 'curiste', ['leonie'], ['inscrit']],
      [undefined, 'hall', 'cafard', ['retourner'], ['regle']],
      [undefined, 'hall', 'guichet', ['leonie', 'reglement'], ['inscrit']],
      [undefined, 'bains', 'leonie', ['nom'], ['client', 'su_leonie', 't_curiste', 't_cafard']],
      [undefined, 'bains', 'leonie', ['coupe'], ['nommee']],
      ['acte2', 'bains2', 'leonie', ['savon'], ['manchettes']],
      ['acte2', 'loge', 'baron', ['lebrun'], ['carte_eue']],
      ['acte2', 'scene2', 'craque', ['venir'], ['demande']],
      ['acte2', 'coulisses', 'sincere', ['vraie', 'fausse'], [...reveillee, 'reglee_dit']],
      ['acte2', 'coulisses', 'sincere', ['maire', 'ponctuel', 'dents'], [...reveillee, 'vraie', 'craque_vient']],
      ['acte2', 'coulisses', 'sincere', ['finale'], [...reveillee, 'vraie', 'fausse']],
      ['acte2', 'hall2', 'vera', ['suivre'], ['cru']],
      ['acte3', 'scene3', 'craque', ['paradoxe'], ['su_regle']],
      ['acte3', 'loge3', 'gerard', ['rires'], ['rouleau_pris']],
      ['acte3', 'scene3', 'sincere', ['duree'], ['demande_duree']],
      ['acte3', 'scene3', 'sincere', ['menteur'], ['demi']],
      ['acte3', 'hall3', 'guichet', ['diplome'], ['demi']],
      ['acte3', 'hall3', 'vera', ['place'], ['fauteuil', 'finaliste', 'panneau', 'silence']],
    ];
    for (const [chapter, scene, on, held, learnt] of cases) {
      const start = { ...newGame(ep, chapter).state, scene, flags: [...newGame(ep, chapter).state.flags, ...learnt.filter((f) => reveillee.includes(f))] };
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
  it('rend vrais trois mensonges, et laisse « Ce n’est pas moi » barré jusqu’au bout', () => {
    let s = newGame(ep).state;
    const vrais = [['bain'], ['bain', 'crois'], ['bain', 'crois', 'menteur']];
    for (const [i, r] of acts.entries()) {
      for (const a of r.solution!) s = perform(ep, s, a).state;
      expect(Object.keys(ep.lies).filter((l) => isTrue(ep, s, l)).sort(), ep.acts![i]).toEqual(vrais[i]);
    }
    expect(s.done).toBe(true);
    expect(isTrue(ep, s, 'pasmoi')).toBe(false);
  });
});

describe('les cocardes', () => {
  it('opposent à chaque phrase entendue une phrase retournée, et un moyen de la laisser telle quelle', () => {
    const seules = Object.entries(ep.dialogues).filter(([id]) => id.startsWith('r_'));
    expect(seules.length).toBeGreaterThan(8);
    for (const [id, d] of seules) {
      expect(d.choices.some((c) => c.flip), id).toBe(true);
      expect(d.choices.some((c) => c.id === 'telle'), id).toBe(true);
      for (const c of d.choices) for (const t of [fr, en]) expect(t[`choix.${id}.${c.id}`], `${id}.${c.id}`).toBeTruthy();
    }
  });
  it('ne laissent retourner une phrase qu’une fois la règle lue', () => {
    for (const [id, d] of Object.entries(ep.dialogues)) if (id !== 'r_coupe') for (const c of d.choices) if (c.flip) expect(c.when, `${id}.${c.id}`).toContain('regle');
  });
  it('bleues donnent toujours leurs trois phrases dans l’ordre : fausse, vraie, fausse', () => {
    for (const c of ep.dialogues.curiste!.choices) {
      const n = c.steps.filter((s): s is string => typeof s === 'string' && s.startsWith('u:')).map((s) => s.at(-1));
      expect(n, c.id).toEqual(['1', '2', '3']);
    }
  });
});

describe('la finale', () => {
  it('attend le joueur : se taire est toujours possible, et personne ne le presse', () => {
    const d = ep.dialogues.silence!;
    expect(d.stay).toBe(true);
    expect(d.choices.find((c) => c.id === 'taire')).toMatchObject({ quiet: true });
    expect(d.choices.find((c) => c.id === 'taire')!.when).toBeUndefined();
  });
  it('fait réagir la salle à chaque souvenir raconté pendant la manche', () => {
    for (const c of ep.dialogues.manche1!.choices) expect(c.steps.some((s) => typeof s === 'object' && 'sfx' in s), c.id).toBe(true);
  });
});

describe('les phrases à recoller', () => {
  it('ont une réponse pour chaque association', () => {
    for (const id of ['coller']) {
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
