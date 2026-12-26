import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type State, type Step, choices, comboKey, isTrue, newGame, perform, validState } from '@odilon/engine/core';
import { flatten, type Texts } from '../../../packages/engine/src/i18n.ts';
import { explore } from '../../../packages/engine/src/solver.ts';
import { episode as ep } from '../src/episode.ts';
import type { Heros } from '../src/outils.ts';

const load = (f: string) => flatten(JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as Texts);
const fr = load('../locales/fr.json');
const en = load('../locales/en.json');
/** Un rapport par acte : le premier, puis chaque acte suivant depuis son chapitre. */
const acts = ep.acts!.map((a, i) => explore(ep, i ? a : undefined));
const reached = new Set(acts.flatMap((r) => [...r.keys]).map((k) => k.replace(/^note:/, 'note.')));

/** Toutes les répliques et notes écrites dans l'épisode, atteintes ou non. */
const written = new Set<string>();
const items = new Set<string>();
/** Les mêmes, avec la lettre de celui qui parle. */
const toutes = new Set<string>();
const scan = (steps: Step[]): void => {
  for (const s of steps) {
    if (typeof s === 'string') { written.add(s.slice(s.indexOf(':') + 1)); toutes.add(s); }
    else if ('note' in s) written.add(`note.${s.note}`);
    else if ('give' in s) items.add(s.give);
    else if ('cast' in s) for (const h of Object.values(s.cast)) h.items.forEach((i) => items.add(i));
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

/** Les deux autres Odilon, au même endroit et les poches vides. */
const seuls = (hero: Heros, scene: string): NonNullable<State['others']> => Object.fromEntries((['poli', 'presse', 'menteur'] as const).filter((h) => h !== hero).map((h) => [h, { scene, from: '', items: [] }]));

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
    const spare = new Set((JSON.stringify(Object.values(ep.scenes).flatMap((s) => s.hotspots.map((h) => h.items._))).match(/"[a-z]:[^"]+"/g) ?? []).map((l) => l.slice(3, -1)));
    // Le dernier but de ces listes est atteint au moment où la liste quitte le carnet.
    const closing = ['but.partir.cabine.fait', 'but.retrouver.relier.fait', 'but.rattraper.hier.fait', 'but.reste.citer.fait', 'but.pied.rendre.fait', 'but.table.gratin.fait', 'but.adeux.manteau.fait'];
    expect([...written].filter((k) => !reached.has(k) && !spare.has(k) && !closing.includes(k))).toEqual([]);
  });
  it('démarre chaque chapitre dans un état que le joueur peut vraiment atteindre', () => {
    const path: State[] = [newGame(ep).state];
    for (const r of acts) for (const a of r.solution!) path.push(perform(ep, path.at(-1)!, a).state);
    for (const name of Object.keys(ep.chapters!)) {
      const id = ({ hero, scene, flags, items, others }: State) => JSON.stringify([hero, scene, [...flags].sort(), [...items].sort(), Object.entries(others ?? {}).map(([h, o]) => [h, o.scene, o.items]).sort()]);
      expect(path.map(id), name).toContain(id(newGame(ep, name).state));
    }
  });
  it('ne propose une réplique qu’une fois son sujet découvert', () => {
    // [chapitre, qui, lieu, à qui parler, répliques en attente, ce qu'il faut avoir appris]
    const cases: [string | undefined, Heros | undefined, string, string, string[], string[]][] = [
      [undefined, undefined, 'tour', 'cabine', ['groupe'], ['compte', 'tarif']],
      [undefined, undefined, 'tour', 'borne', ['compte'], ['compte']],
      [undefined, 'poli', 'apresvous', 'porte', ['dos'], ['salue', 'vu_sortie']],
      [undefined, 'poli', 'apresvous', 'honore', ['fatigue'], ['salue', 'passe']],
      [undefined, 'poli', 'apresvous', 'honore', ['tenir'], ['salue', 'passe', 'etire']],
      [undefined, 'poli', 'apresvous', 'tube', ['temoin'], ['passe', 'conf', 'temoin']],
      [undefined, 'poli', 'apresvous', 'tube', ['presse'], ['passe', 'conf', 'express']],
      [undefined, 'menteur', 'tour', 'borne', ['gm', 'gd', 'md'], ['l1', 'l2', 'l3']],
      [undefined, 'menteur', 'tour', 'vigile', ['honnete'], ['temoin', 'conf']],
      ['acte2', 'menteur', 'reste', 'balthazar', ['etiquettes'], ['refus']],
      ['acte2', 'menteur', 'reste', 'balthazar', ['nom'], ['refus', 'onze']],
      ['acte2', 'poli', 'colombe', 'colombe', ['depuis'], ['dine', 'heure']],
      ['acte2', 'poli', 'colombe', 'colombe', ['gaspard'], ['dine', 'rond', 'depuis']],
      ['acte2', 'poli', 'tour2', 'tube', ['citer'], ['dit_mere']],
      ['acte2', 'menteur', 'bureau', 'gaspard', ['mere'], ['mere']],
      ['acte3', 'menteur', 'tour3', 'borne', ['heure'], ['pose']],
      ['acte3', 'menteur', 'tour3', 'borne', ['heure_dite'], ['pose', 'demande_heure']],
      ['acte3', 'poli', 'apresvous3', 'honore', ['bocal'], ['veut_apres']],
      ['acte3', 'poli', 'apresvous3', 'tube', ['heure'], ['heure_vue', 'demande_heure']],
      ['acte3', 'poli', 'apresvous3', 'tube', ['temps'], ['pose']],
      ['acte3', 'poli', 'recomposition', 'manteau', ['complet'], ['vote']],
      ['acte3', 'poli', 'recomposition', 'manteau', ['entrer'], ['vote', 'essaye']],
    ];
    for (const [chapter, hero, scene, on, held, learnt] of cases) {
      const base = newGame(ep, chapter).state;
      const start: State = { ...base, scene, ...(hero ? { hero, others: seuls(hero, scene) } : {}), flags: [...base.flags, ...(hero && !chapter ? ['trois'] : [])] };
      // Le premier bonjour passe avant les répliques ; ce qui se fait au lieu de se dire passe par « Utiliser ».
      const offered = (from: State) => {
        const seen = new Set<string>();
        for (const verb of ['talk', 'use'] as const) {
          let s = from;
          const spot = ep.scenes[scene]!.hotspots.find((h) => h.id === on)!;
          if (!spot.verbs[verb]) continue;
          for (let n = 0; n < 3 && !s.talk; n++) s = perform(ep, s, { t: 'verb', on, verb }).state;
          for (const c of choices(ep, s)) seen.add(c.id);
        }
        return [...seen];
      };
      for (const id of held) expect(offered(start), `${scene}/${on}`).not.toContain(id);
      expect(offered({ ...start, flags: [...start.flags, ...learnt] }), `${scene}/${on}`).toEqual(expect.arrayContaining(held));
    }
  });
  it('rend vrais trois mensonges, et laisse « Je suis au complet » barré jusqu’au bout', () => {
    let s = newGame(ep).state;
    const vrais = [['presse'], ['presse', 'scrupule'], ['presse', 'scrupule', 'temps']];
    for (const [i, r] of acts.entries()) {
      for (const a of r.solution!) s = perform(ep, s, a).state;
      expect(Object.keys(ep.lies).filter((l) => isTrue(ep, s, l)).sort(), ep.acts![i]).toEqual(vrais[i]);
    }
    expect(s.done).toBe(true);
    expect(isTrue(ep, s, 'complet')).toBe(false);
  });
});

describe('les trois Odilon', () => {
  /** Toutes les situations de la solution, acte par acte. */
  const chemin: State[] = [newGame(ep).state];
  for (const r of acts) for (const a of r.solution!) chemin.push(perform(ep, chemin.at(-1)!, a).state);
  const aTrois = chemin.filter((s) => s.hero);

  it('se dirigent chacun leur tour, et l’on revient à sa place en changeant', () => {
    const s = aTrois[0]!;
    for (const hero of Object.keys(s.others!) as Heros[]) {
      const la = perform(ep, s, { t: 'hero', hero }).state;
      expect([la.hero, la.scene, la.items]).toEqual([hero, s.others![hero]!.scene, s.others![hero]!.items]);
      const retour = perform(ep, la, { t: 'hero', hero: s.hero! }).state;
      expect([retour.hero, retour.scene, retour.items]).toEqual([s.hero, s.scene, s.items]);
    }
  });
  it('n’ont jamais le même objet à deux', () => {
    for (const s of aTrois) {
      const tout = [...s.items, ...Object.values(s.others ?? {}).flatMap((o) => o.items)];
      expect(new Set(tout).size, tout.join(' ')).toBe(tout.length);
    }
  });
  it('retrouvent leur place et leur sacoche quand la partie est reprise', () => {
    for (const s of aTrois) expect(validState(ep, JSON.parse(JSON.stringify(s)))).toBe(true);
  });
  it('peuvent finir chaque acte quel que soit celui que l’on dirige d’abord', () => {
    for (const act of ['acte2', 'acte3']) {
      const s = newGame(ep, act).state;
      for (const hero of Object.keys(s.others!)) {
        // On peut toujours rendre la main à celui qui commence : la solution marche donc aussi de là.
        let t = perform(ep, perform(ep, s, { t: 'hero', hero }).state, { t: 'hero', hero: s.hero! }).state;
        for (const a of acts[ep.acts!.indexOf(act)]!.solution!) t = perform(ep, t, a).state;
        expect(t.done || t.flags.includes('a3'), `${act} ${hero}`).toBe(true);
      }
    }
  });
});

describe('chacun son défaut', () => {
  const menteries = Object.entries(ep.dialogues).flatMap(([d, x]) => x.choices.filter((c) => c.fib).map((c) => ({ d, c })));

  it('le Menteur n’ouvre rien en mentant, sauf la route du Reste, et le caillou qui le fait taire', () => {
    const agit = (steps: Step[]): boolean => steps.some((s) => typeof s === 'object' && ('go' in s || 'give' in s || ('set' in s && s.set !== 'temoin')));
    expect(menteries.length).toBeGreaterThan(8);
    expect(menteries.filter(({ c }) => agit(c.steps)).map(({ d, c }) => `${d}.${c.id}`)).toEqual(['destination.sais', 'elle.amie', 'elle.sais_plus']);
  });
  it('le Poli ne se voit jamais proposer un mensonge du Menteur, et peut le citer deux fois', () => {
    for (const { d } of menteries) expect(d, d).not.toMatch(/_poli$|_presse$/);
    expect(fr['choix.tube_poli.temoin']).toMatch(/^Il dit qu/);
    expect(fr['choix.tube2_poli.citer']).toContain('Il dit que');
  });
  it('le Pressé ne finit aucune phrase, dans aucune langue', () => {
    const lignes = [...toutes].filter((l) => l.startsWith('r:')).map((l) => l.slice(2));
    const dits = ['celerine', 'celerine3', 'tube_presse', 'four'].flatMap((d) => ep.dialogues[d]!.choices.filter((c) => !c.quiet).map((c) => `choix.${d}.${c.id}`));
    expect(lignes.length).toBeGreaterThan(50);
    for (const t of [fr, en]) expect([...lignes, ...dits].filter((k) => !/[^.!?]…$|^« Tout le monde arr… »$|^“Everybody arri…”$/.test(t[k]!)).map((k) => t[k])).toEqual([]);
  });
  it('« C’est elle » n’est dit que par le Menteur', () => {
    expect([...toutes].filter((l) => /elle$/.test(l) && /^[pr]:/.test(l))).toEqual([]);
    expect(toutes).toContain('m:caillou.elle');
  });
});

describe('le vote', () => {
  it('laisse trace du choix pour l’épisode 8, mais ne retient personne', () => {
    const fins = ep.dialogues.adeux!.choices.map((c) => {
      const base = newGame(ep, 'acte3').state;
      const s = perform(ep, { ...base, hero: 'poli', scene: 'recomposition', others: seuls('poli', 'recomposition'), flags: [...base.flags, 'dinent'], talk: 'adeux' }, { t: 'say', choice: c.id }).state;
      expect(s.flags).toContain(`vote_${c.id}`);
      expect(Object.keys(s.others!)).toEqual(['presse']);
      return s.scene;
    });
    expect(fins).toEqual(['recomposition', 'recomposition', 'recomposition']);
  });
});

describe('les morceaux à rendre et les phrases à finir', () => {
  it('ont une réponse pour chaque association', () => {
    for (const [id, n] of [['tri', 25], ['fins', 9]] as const) {
      const all = ep.dialogues[id]!.choices;
      expect(new Set(all.map((c) => c.pick!.join('+'))).size, id).toBe(n);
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
