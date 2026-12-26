import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { type State, type Step, choices, comboKey, isTrue, newGame, perform } from '@odilon/engine/core';
import { flatten, type Texts } from '../../../packages/engine/src/i18n.ts';
import { explore } from '../../../packages/engine/src/solver.ts';
import { episode as ep } from '../src/episode.ts';
import { EXCUSES, RECUS, REPONSES } from '../src/acte2.ts';

const load = (f: string) => flatten(JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8')) as Texts);
const fr = load('../locales/fr.json');
const en = load('../locales/en.json');
/** Un rapport par acte : le premier, puis chaque acte suivant depuis son chapitre. */
const acts = ep.acts!.map((a, i) => explore(ep, i ? a : undefined));
/** Les phrases qui répondent au vote de l’épisode 7. */
const rappels = ['nous', 'convenables', 'taire'].map((v) => `assis.${v}`);
const reached = new Set([...acts.flatMap((r) => [...r.keys]), ...rappels].map((k) => k.replace(/^note:/, 'note.')));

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
    const spare = new Set((JSON.stringify(Object.values(ep.scenes).flatMap((s) => s.hotspots.map((h) => h.items._))).match(/"[a-z]:[^"]+"/g) ?? []).map((l) => l.slice(3, -1)));
    // Le dernier but de ces listes est atteint au moment où la liste quitte le carnet.
    const closing = ['but.entrer.demasquer.fait', 'but.rendre.fermer.fait', 'but.retrouver.menteur.fait', 'but.asseoir.commencer.fait', 'but.excuses.porte.fait', 'but.phrase.fond.fait', 'but.minuit.case.fait'];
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
    // [chapitre, dialogue, répliques en attente, ce qu'il faut avoir appris]
    const cases: [string | undefined, string, string[], string[]][] = [
      [undefined, 'guichet', ['recu'], ['devise', 'intact']],
      [undefined, 'barnabe', ['comment'], ['reve']], [undefined, 'rose', ['comment'], ['reve']], [undefined, 'theodule', ['comment'], ['reve']], [undefined, 'leonie', ['comment'], ['reve']],
      [undefined, 'index', ['sifflet_courant', 'sifflet_expres'], ['dit_barnabe']], [undefined, 'index', ['bonnet_amour'], ['dit_rose']], [undefined, 'index', ['crayon_reflechissant'], ['dit_theodule']], [undefined, 'index', ['serviette_expres'], ['dit_leonie']],
      ['acte2', 'poser', ['casquette'], ['plaque']],
      ['acte2', 'quittance', ['mensonge'], ['nature']],
      ['acte3', 'quittance3', ['dessert'], ['prejudice']], ['acte3', 'quittance3', ['ete'], ['trouve']],
      ['acte3', 'sanzavis', ['registres'], ['registres']], ['acte3', 'sanzavis', ['reste'], ['trouve']],
      ['acte3', 'index3', ['tort'], ['veut_jugement']],
      ['acte3', 'tube', ['sincere'], ['veut_jugement']], ['acte3', 'tube', ['colombe'], ['prejudice']],
      ['acte3', 'case', ['moi2'], ['m1']], ['acte3', 'case', ['moi3'], ['m1', 'm2']],
    ];
    for (const [chapter, talk, held, learnt] of cases) {
      const base = newGame(ep, chapter).state;
      const offered = (flags: string[]) => choices(ep, { ...base, talk, flags: [...base.flags, ...flags] }).map((c) => c.id);
      for (const id of held) expect(offered([]), talk).not.toContain(id);
      expect(offered(learnt), talk).toEqual(expect.arrayContaining(held));
    }
  });
  it('ne montre le tableau qu’une fois la devise entendue', () => {
    const base = newGame(ep).state;
    const talk = (flags: string[]) => perform(ep, { ...base, flags }, { t: 'verb', on: 'tableau', verb: 'use' }).state.talk;
    expect(talk([])).toBeNull();
    expect(talk(['devise'])).toBe('annonce');
  });
});

/** Toutes les situations de la solution, d'un bout à l'autre. */
const chemin: State[] = [newGame(ep).state];
for (const r of acts) for (const a of r.solution!) chemin.push(perform(ep, chemin.at(-1)!, a).state);

describe('les trois mensonges', () => {
  it('deviennent vrais l’un après l’autre, et « Je suis au complet » le dernier', () => {
    const vrais = (s: State) => Object.keys(ep.lies).filter((l) => isTrue(ep, s, l));
    expect(vrais(newGame(ep, 'acte2').state)).toEqual(['personne']);
    expect(chemin.at(-1)!.done).toBe(true);
    expect(vrais(chemin.at(-1)!).sort()).toEqual(['complet', 'elle', 'personne']);
    for (const s of chemin) if (!s.flags.includes('choisi')) expect(isTrue(ep, s, 'complet')).toBe(false);
  });
  it('la même phrase est barrée à la première question, et libre à la seconde', () => {
    const base = newGame(ep, 'acte3').state;
    const premiere: State = { ...base, scene: 'dernier3', talk: 'case', flags: [...base.flags, 'm1', 'm2'] };
    expect(isTrue(ep, premiere, 'elle')).toBe(false);
    expect(perform(ep, premiere, { t: 'say', choice: 'elle' }).state.talk).toBe('case');
    const seconde = perform(ep, premiere, { t: 'say', choice: 'moi3' }).state;
    expect(seconde.talk).toBe('lumiere');
    expect(isTrue(ep, seconde, 'elle')).toBe(true);
    for (const t of [fr, en]) expect(new Set([t['choix.enfant.elle'], t['choix.case.elle'], t['choix.lumiere.elle'], t['mensonge.elle.dit']]).size).toBe(1);
  });
  it('« C’est moi » demande trois essais, dans l’ordre', () => {
    let s: State = { ...newGame(ep, 'acte3').state, scene: 'dernier3', talk: 'case' };
    for (const c of ['moi1', 'moi2', 'moi3']) {
      expect(choices(ep, s).filter((x) => x.hard).map((x) => x.id)).toEqual([c]);
      s = perform(ep, s, { t: 'say', choice: c }).state;
    }
    expect(s.flags).toContain('m3');
  });
});

describe('la scène de l’enfance', () => {
  it('ne laisse qu’une phrase possible, et aucun moyen de partir', () => {
    const s: State = { ...newGame(ep, 'acte2').state, scene: 'scene', talk: 'enfant' };
    expect(ep.dialogues.enfant!.stay).toBe(true);
    expect(choices(ep, s).filter((c) => !c.shut).map((c) => c.id)).toEqual(['elle']);
    expect(fr['choix.enfant.moi']).toBe(fr['choix.case.moi3']);
  });
  it('n’est jamais annoncée : ni le prénom, ni le mensonge, avant l’heure', () => {
    const avant = (r: (typeof acts)[number]) => [...r.keys].map((k) => k.replace(/^note:/, 'note.'));
    const sans = (keys: string[], mot: RegExp) => keys.filter((k) => [k, `${k}@note`].some((x) => mot.test(fr[x] ?? '') || mot.test(en[x] ?? '')));
    expect(sans(avant(acts[0]!), /Constance/)).toEqual([]);
    expect(sans(avant(acts[1]!), /Constance/)).toEqual(['sortie.constance']);
  });
});

describe('les sept reçus', () => {
  it('sont là même pour qui commence par cet épisode', () => {
    expect(newGame(ep, 'acte2').state.items).toContain('recus');
    expect(ep.dialogues.recus!.choices.map((c) => c.id)).toEqual([...RECUS]);
    for (const t of [fr, en]) expect(RECUS.filter((r) => !t[`choix.recus.${r}`] || !t[`choix.recus.${r}@mot`])).toEqual([]);
  });
  it('ont chacun une excuse au plus, et chaque excuse un seul reçu', () => {
    const avant: string[] = [];
    for (const e of EXCUSES) {
      const base: State = { ...newGame(ep, 'acte2').state, scene: 'assis', talk: 'recus', flags: ['a2', 'manche', 'assis', ...avant] };
      const justes = RECUS.filter((r) => perform(ep, base, { t: 'say', choice: r }).state.flags.includes(`e_${e}`));
      expect(justes, e).toEqual([REPONSES[e]]);
      avant.push(`e_${e}`);
    }
  });
});

describe('les notes de bas de page', () => {
  it('suivent chaque réplique de Mme Quittance, sauf « Régulièrement. »', () => {
    const sans = [...toutes].filter((l) => l.startsWith('q:')).map((l) => l.slice(2)).filter((k) => !(`${k}@note` in fr));
    expect(sans).toEqual(['inspection.regulierement']);
    expect(fr['excuse.qui@note']).toBe('');
  });
  it('n’appartiennent qu’à elle', () => {
    const notes = Object.keys(fr).filter((k) => k.endsWith('@note')).map((k) => `q:${k.slice(0, -5)}`);
    expect(notes.filter((k) => !toutes.has(k))).toEqual([]);
  });
});

describe('les deux fins', () => {
  it('se terminent toutes les deux', () => {
    for (const choice of ['reprendre', 'laisser']) {
      const base = newGame(ep, 'acte3').state;
      let s: State = { ...base, scene: 'choix', talk: 'choix', flags: [...base.flags, 'm3', 'question2', 'ouverte'] };
      s = perform(ep, s, { t: 'say', choice }).state;
      expect([s.talk, isTrue(ep, s, 'complet')]).toEqual(['complet', true]);
      s = perform(ep, s, { t: 'say', choice: 'complet' }).state;
      expect([s.done, s.flags.includes(`fin_${choice}`)]).toEqual([true, true]);
    }
  });
});

describe('le vote de l’épisode 7', () => {
  it('se retrouve dans la première phrase du Menteur, et ne bloque personne', () => {
    const dits = [[], ['vote_nous'], ['vote_convenables'], ['vote_taire']].map((recalled) => {
      let s = newGame(ep, undefined, recalled).state;
      const keys: string[] = [];
      for (const a of acts[0]!.solution!) { const r = perform(ep, s, a); s = r.state; keys.push(JSON.stringify(r)); }
      expect(s.flags, recalled.join()).toEqual(expect.arrayContaining(['a2', ...recalled]));
      return ['nous', 'convenables', 'taire'].filter((v) => keys.some((k) => k.includes(`assis.${v}`)));
    });
    expect(dits).toEqual([['taire'], ['nous'], ['convenables'], ['taire']]);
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
    expect(Object.keys(fr).filter((k) => !auto.test(k) && !used.has(k.replace(/@note$/, '')))).toEqual([]);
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
