/**
 * Le cœur du jeu : règles pures, sans écran ni navigateur.
 * Le jeu affiché et le testeur automatique utilisent exactement ce code.
 */

/** Conditions : « a & !b & has:montre », ou « a & b | c ». « in:lieu » : là où l’on est. À plusieurs héros, « is:poli » : c’est lui que l’on dirige ; « at:poli/gare » : il est là. Vide = toujours vrai. */
export type Cond = string;

/** Un pas de script. Une chaîne « qui:clé » est une réplique ; la clé renvoie au fichier de langue. */
export type Step =
  | string
  | { set: string }
  /** « to » : dans la sacoche d'un autre héros, où qu'il soit. */
  | { give: string; to?: string }
  | { lose: string }
  | { note: string }
  | { lie: string }
  /** « by » : on entre ou on sort par la lorgnette, l'image se ferme en rond puis se rouvre. */
  | { go: string; by?: 'lorgnette' }
  | { walk: [number, number] }
  | { anim: string; actor: string }
  /** Le compagnon roule tout seul jusque-là ; il rejoindra Odilon à son prochain pas. */
  | { slide: [number, number] }
  | { mood: string }
  | { sfx: string }
  /** Change l'ambiance sans changer de lieu ; elle tient jusqu'au prochain lieu. */
  | { music: string }
  /** Écran noir : une nuit passe. Les bulles restent visibles. */
  | { dark: boolean }
  | { talk: string | null }
  | { end: true }
  /** Passe à un autre acte : carton de titre, puis la partie repart de ce chapitre. Le carnet est gardé. */
  | { act: string }
  /** On dirige maintenant cet autre héros, là où il se trouve. */
  | { hero: string }
  /** Un autre héros change de lieu, sans qu'on le voie. */
  | { move: string; to: string }
  /** Il est arrivé quelque chose à cet autre héros : son portrait le signale. */
  | { news: string }
  /** Le héros se divise, ou se recompose (liste vide) : qui est où, avec quoi, et qui l'on dirige d'abord. */
  | { cast: Record<string, Whereabouts>; as?: string }
  | { if: Cond; then: Step[]; else?: Step[] }
  /** Une liste différente à chaque passage, puis la dernière en boucle. Jamais de changement d'état dedans. */
  | { turn: string; of: Step[][] };

/** Un héros que l'on ne dirige pas pour l'instant. */
export interface Whereabouts { scene: string; from?: string; items: string[]; }

export type Verb = 'look' | 'take' | 'talk' | 'use';
export const VERBS: Verb[] = ['look', 'talk', 'take', 'use'];

export interface Hotspot {
  id: string;
  /** Zone cliquable : x, y, largeur, hauteur, en unités de scène. */
  rect: [number, number, number, number];
  /** Où Odilon se place pour agir. */
  stand: [number, number];
  when?: Cond;
  verbs: Partial<Record<Verb, Step[]>>;
  /** Objet utilisé sur la cible. « _ » : réponse à tous les autres objets. */
  items: Record<string, Step[]> & { _: Step[] };
  /** La zone suit le compagnon : `rect` se compte alors depuis ses pieds, et Odilon agit de là où il est. */
  follow?: boolean;
}
export interface ActorSpec {
  rig: string;
  at: [number, number];
  scale: number;
  when?: Cond;
  /** Hauteur de la bulle au-dessus des pieds, en unités de scène. */
  head: number;
  /** Détails visibles selon l'histoire : pièce cachée ou teintée. */
  dress?: Dress[];
  /** Demi-largeur de l'ombre au sol, si la valeur par défaut ne convient pas ; 0 pour aucune. */
  shadow?: number;
  /** Tourné vers la gauche. */
  mirror?: boolean;
  /** La tête en bas, les pieds sur un plafond : `at` reste le point de ses pieds. */
  upside?: boolean;
}
export interface Dress { piece: string; when?: Cond; hide?: boolean; tint?: number; /** La pièce tremble (un bruit). */ shake?: boolean; }
/** « top » : par-dessus tout, même la nuit (une lumière). */
export interface PropSpec { image: string; when?: Cond; top?: boolean; /** L’accessoire tremble tant que c’est vrai (un bruit). */ shake?: Cond; /** Posé parmi les personnages, à cette profondeur : il cache ceux qui sont derrière. */ z?: number; }
/** Celui qui suit Odilon de lieu en lieu, à quelques pas. « held » : il le porte à la main. */
export interface CompanionSpec { id: string; rig: string; scale: number; head: number; gap: number; when?: Cond; held?: Cond; dress?: Dress[]; shadow?: number; /** Il a des jambes, et s’en sert. */ walks?: boolean; }
export interface LabelSpec {
  key: string;
  at: [number, number];
  size: number;
  /** Largeur de la planche : un texte plus long, dans une autre langue, se réduit pour y tenir. */
  width?: number;
  angle?: number;
  /** Bosse du texte au milieu, pour suivre une planche courbe. */
  arc?: number;
  color?: string;
  /** Écrit à la main plutôt que peint. */
  hand?: boolean;
  /** Usure de la peinture, de 0 à 1. */
  wear?: number;
  /** Écrit sur un accessoire placé parmi les personnages : la même profondeur que lui. */
  z?: number;
  /** Écrit sur le premier plan, devant les personnages. */
  top?: boolean;
  when?: Cond;
}
export interface SceneSpec {
  /** Décor et nom d'un autre lieu, quand le même endroit revient dans un acte suivant. */
  art?: string;
  /** Sol praticable : x min, y min, x max, y max. */
  walk: [number, number, number, number];
  /** Taille d'Odilon en haut et en bas du sol. */
  depth: [number, number];
  /** Taille d'Odilon quand un script l'emmène au-delà du sol (une porte au loin). */
  far?: number;
  /** Quand montrer le plan « nuit » du lieu. */
  night?: Cond;
  /** Force de la nuit, de 0 à 1 (1 par défaut) : moins sombre quand la nuit est une fête. */
  dusk?: number;
  /** Point d'arrivée selon le lieu d'où l'on vient. */
  enter: Record<string, [number, number]>;
  actors: Record<string, ActorSpec>;
  props: PropSpec[];
  labels: LabelSpec[];
  hotspots: Hotspot[];
  music: string;
  /** Gros plan : Odilon est penché dessus, on ne le voit pas et il ne marche pas. C'est le point d'où sort sa bulle. */
  close?: [number, number];
  /** Un applaudimètre : le pied de son aiguille et sa longueur. Les sons « bravo1 » à « bravo5 » la font monter. */
  meter?: { at: [number, number]; length: number };
  /** Le fond défile (un train) : unités de scène par seconde. */
  travel?: number;
  /** Une bouche de tube : la voix de ceux qui ne sont pas là en sort. */
  pipe?: [number, number];
}
export interface ItemSpec {
  use?: Step[];
  look: Step[];
}
export interface Choice {
  id: string; when?: Cond; lie?: string; steps: Step[];
  /** Une réponse en deux moitiés, à composer sur la planchette du dialogue (`grid`). */
  pick?: [string, string];
  /** Un geste ou un silence, plutôt qu’une phrase. */
  quiet?: boolean;
  /** Un morceau de ce que l’autre vient de dire, à relever (`grid: 'morceaux'`). */
  piece?: boolean;
  /** Le contraire de ce que l’autre vient de dire, déjà écrit dans les textes : « Retourner ». */
  flip?: boolean;
  /** Un mensonge dit sans bégayer, par un héros à qui cela ne coûte rien. */
  fib?: boolean;
  /** Barrée pour de bon : on la voit, on ne peut pas la dire. */
  shut?: boolean;
  /** Difficile à dire : le bouton tremble. */
  hard?: boolean;
}
/**
 * `grid` range les choix à deux moitiés sur une planchette au lieu d’une liste.
 * « echo » : une phrase et un réglage du couvercle ; « paires » : un début et une fin à recoller.
 * « cartes » : des papiers à poser sur la table, un titre (`choix.x.y`) et ce qu’il y a d’écrit (`choix.x.y@mot`).
 * « morceaux » : la réponse de l’autre reste affichée, et chaque morceau (`piece`) se relève d’un clic.
 */
export interface Dialogue { with: string; choices: Choice[]; grid?: 'echo' | 'paires' | 'morceaux' | 'cartes'; /** On ne peut pas s’en aller sans répondre. */ stay?: boolean; }
/** Un mensonge connu devient vrai dès que sa condition est remplie. */
export interface LieSpec { truth: Cond; }
/** Un point de départ : le début de l'épisode, ou un chapitre qu'on veut essayer directement. */
export interface StartSpec { scene: string; items: string[]; script: Step[]; from?: string; flags?: string[]; lies?: string[]; notes?: string[]; said?: string[]; /** Plusieurs héros : celui que l'on dirige, et où sont les autres. */ hero?: string; others?: Record<string, Whereabouts>; }
/** L’acteur « sacoche » : une voix qui sort de la sacoche d’Odilon. */
export interface SpeakerSpec { actors: string[]; color: string; style?: 'pneumatique' | 'recit' | 'ardoise'; /** Une cocarde se respecte : rouge, il ment toujours ; bleue, une phrase fausse, une vraie, une fausse. Montrée à côté du nom. */ cocarde?: 'rouge' | 'bleue'; }
export interface Episode {
  id: string;
  /** Une lettre par personnage, celle des répliques « qui:clé ». */
  speakers: Record<string, SpeakerSpec>;
  /** Ce qui change sur Odilon selon l'histoire, dans tous les lieux. */
  hero?: Dress[];
  /** Plusieurs héros, que l'on dirige tour à tour : leur dessin, la lettre de leurs répliques et leur musique. Le carnet est commun. */
  heroes?: Record<string, { rig: string; speaker: string; music: string }>;
  companion?: CompanionSpec;
  /** Ce qu’une partie d’un autre épisode a laissé : ces états, s’ils y sont dans sa sauvegarde, se retrouvent au début de chaque acte. */
  recall?: { from: string; flags: string[] };
  start: StartSpec;
  /** Départs directs, pour essayer une partie sans rejouer le début : « ?chapitre=nom » dans l'adresse. */
  chapters?: Record<string, StartSpec>;
  /** Les actes, dans l'ordre, pour l'écran titre : chacun est un chapitre, sauf le premier (« debut »). */
  acts?: string[];
  scenes: Record<string, SceneSpec>;
  items: Record<string, ItemSpec>;
  /** Combinaisons dans la sacoche, clés « a+b » triées ; « a+_ » : réponse par défaut d'un objet. */
  combos: Record<string, Step[]>;
  dialogues: Record<string, Dialogue>;
  lies: Record<string, LieSpec>;
  /** L'image de titre est sombre : les petites lignes s'y écrivent en clair. */
  nightTitle?: boolean;
  /** Ce qui reste à trouver, en tête du carnet. Textes : « but.<liste>.titre », puis « but.<liste>.<but>.{nom,fait,<piste>} ». */
  goals?: GoalList[];
}
/** Une liste de buts, affichée tant que `when` est vrai ; sans `act`, c'est celle du premier acte. La première piste dont la condition est remplie est la bonne ; la dernière n'en a pas. */
export interface GoalList { id: string; act?: string; when?: Cond; goals: { id: string; done: Cond; hints: [name: string, when?: Cond][]; }[]; }

/** Ce que rend l’écho selon l’ouverture du couvercle : rien, le dernier morceau, ou les deux derniers. */
export type Lid = 'ferme' | 'quart' | 'demi';
export const LIDS: Lid[] = ['ferme', 'quart', 'demi'];
/** Une phrase à dire à l’écho marque ses coupes par des « | » : « Je ne suis pas |l’in|specteur ! ». */
export function echoed(phrase: string, lid: Lid): string {
  const parts = phrase.split('|');
  const back = lid === 'ferme' ? '' : parts.slice(lid === 'quart' ? -1 : -2).join('');
  return back && back !== parts.join('') ? `… ${back.trim()}` : back;
}

export interface State {
  v: 1;
  scene: string;
  from: string;
  /** L'acte en cours ; absent au premier. */
  act?: string;
  flags: string[];
  items: string[];
  lies: string[];
  notes: string[];
  talk: string | null;
  done: boolean;
  /** Choix déjà dits et compteurs de répliques : confort d'affichage, sans effet sur l'histoire. */
  said: string[];
  turns: Record<string, number>;
  /** Celui que l'on dirige, et les autres. Absents quand le héros est seul. */
  hero?: string;
  others?: Record<string, Required<Whereabouts>>;
  /** Les héros à qui il est arrivé quelque chose depuis qu'on les a quittés. */
  news?: string[];
}

export type Action =
  | { t: 'verb'; on: string; verb: Verb }
  | { t: 'item'; item: string; on: string }
  | { t: 'look'; item: string }
  | { t: 'use'; item: string }
  | { t: 'combine'; a: string; b: string }
  | { t: 'say'; choice: string }
  | { t: 'leave' }
  | { t: 'hero'; hero: string };

/** Ce que l'écran doit jouer, dans l'ordre. */
export type Event =
  | { e: 'say'; who: string; key: string }
  | { e: 'state'; state: State }
  | { e: 'scene'; scene: string; from: string; by?: 'lorgnette' }
  | { e: 'walk'; to: [number, number] }
  | { e: 'anim'; actor: string; name: string }
  | { e: 'slide'; to: [number, number] }
  | { e: 'mood'; name: string }
  | { e: 'sfx'; name: string }
  | { e: 'music'; name: string }
  | { e: 'dark'; on: boolean }
  | { e: 'act'; act: string }
  | { e: 'toast'; kind: 'item' | 'lie' | 'truth' | 'note'; id: string };

/** Les buts à afficher maintenant, chacun avec sa piste du moment, ou `null` s'il est atteint. */
export const goals = (ep: Episode, s: State) => (ep.goals ?? []).filter((l) => l.act === s.act && check(s, l.when)).map((l) => ({
  id: l.id, goals: l.goals.map((g) => ({ id: g.id, hint: check(s, g.done) ? null : g.hints.find(([, when]) => check(s, when))![0] })),
}));

const copy = (s: State): State => ({ ...s, flags: [...s.flags], items: [...s.items], lies: [...s.lies], notes: [...s.notes], said: [...s.said], turns: { ...s.turns },
  ...(s.others ? { others: Object.fromEntries(Object.entries(s.others).map(([h, o]) => [h, { ...o, items: [...o.items] }])), news: [...(s.news ?? [])] } : {}) });
const settled = (cast: Record<string, Whereabouts>) => Object.fromEntries(Object.entries(cast).map(([h, o]) => [h, { scene: o.scene, from: o.from ?? 'start', items: [...o.items] }]));

export function check(state: State, cond: Cond | undefined): boolean {
  if (!cond) return true;
  return cond.split('|').some((side) => side.split('&').every((raw) => {
    const term = raw.trim();
    const no = term.startsWith('!');
    const name = no ? term.slice(1).trim() : term;
    const [kind, id] = name.includes(':') ? name.split(':') : ['flag', name];
    if (kind === 'in') return (state.scene === id) !== no;
    if (kind === 'is') return (state.hero === id) !== no;
    if (kind === 'at') { const [h, scene] = id!.split('/'); return ((state.hero === h ? state.scene : state.others?.[h!]?.scene) === scene) !== no; }
    const list = kind === 'has' ? state.items : kind === 'lie' ? state.lies : state.flags;
    return list.includes(id!) !== no;
  }));
}

export const isTrue = (ep: Episode, state: State, lie: string) => check(state, ep.lies[lie]!.truth);
export const comboKey = (a: string, b: string) => [a, b].sort().join('+');

export function newGame(ep: Episode, chapter?: string | null, recalled: string[] = []): { state: State; events: Event[] } {
  const at = ep.chapters?.[chapter ?? ''] ?? ep.start;
  const state: State = {
    v: 1, scene: at.scene, from: at.from ?? 'start', ...(ep.acts?.includes(chapter ?? '') && chapter !== ep.acts[0] ? { act: chapter! } : {}), flags: [...(at.flags ?? []), ...recalled.filter((f) => ep.recall?.flags.includes(f))], items: [...at.items], lies: [...(at.lies ?? [])],
    notes: [...(at.notes ?? [])], talk: null, done: false, said: [...(at.said ?? [])], turns: {},
    ...(at.hero ? { hero: at.hero, others: settled(at.others ?? {}), news: [] } : {}),
  };
  return run(ep, state, at.script);
}

export const hotspots = (ep: Episode, state: State) => ep.scenes[state.scene]!.hotspots.filter((h) => check(state, h.when));
export const choices = (ep: Episode, state: State) =>
  state.talk ? ep.dialogues[state.talk]!.choices.filter((c) => check(state, c.when)) : [];

/** Tout ce que le joueur peut tenter maintenant. */
export function actions(ep: Episode, state: State): Action[] {
  if (state.done) return [];
  if (state.talk) return [...choices(ep, state).filter((c) => !c.shut).map((c): Action => ({ t: 'say', choice: c.id })), ...(ep.dialogues[state.talk]!.stay ? [] : [{ t: 'leave' } as const])];
  const out: Action[] = Object.keys(state.others ?? {}).map((hero) => ({ t: 'hero', hero }));
  for (const h of hotspots(ep, state)) {
    for (const verb of VERBS) if (h.verbs[verb]) out.push({ t: 'verb', on: h.id, verb });
    for (const item of state.items) out.push({ t: 'item', item, on: h.id });
  }
  for (const item of state.items) {
    out.push({ t: 'look', item });
    if (ep.items[item]!.use) out.push({ t: 'use', item });
    for (const b of state.items) if (b !== item) out.push({ t: 'combine', a: item, b });
  }
  return out;
}

/** Le script déclenché par une action. */
export function scriptFor(ep: Episode, state: State, a: Action): Step[] {
  if (a.t === 'hero') return [{ hero: a.hero }];
  if (a.t === 'leave') return [{ talk: null }];
  if (a.t === 'look') return ep.items[a.item]!.look;
  if (a.t === 'use') return ep.items[a.item]!.use ?? [];
  if (a.t === 'combine') return ep.combos[comboKey(a.a, a.b)] ?? ep.combos[`${a.a}+_`] ?? [];
  if (a.t === 'say') {
    const c = choices(ep, state).find((x) => x.id === a.choice && !x.shut);
    if (!c) throw new Error(`Choix indisponible : ${a.choice}`);
    return c.steps;
  }
  const h = hotspots(ep, state).find((x) => x.id === a.on);
  if (!h) throw new Error(`Cible absente : ${a.on}`);
  return a.t === 'verb' ? h.verbs[a.verb] ?? [] : h.items[a.item] ?? h.items._;
}

export function perform(ep: Episode, before: State, a: Action): { state: State; events: Event[] } {
  const state = copy(before);
  if (a.t === 'say') {
    const id = `${state.talk}/${a.choice}`;
    if (!state.said.includes(id)) state.said.push(id);
  }
  return run(ep, state, scriptFor(ep, state, a));
}

function run(ep: Episode, state: State, script: Step[]): { state: State; events: Event[] } {
  const events: Event[] = [];
  const add = (list: string[], id: string) => !list.includes(id) && list.push(id);
  const truths = () => state.lies.filter((l) => isTrue(ep, state, l));
  let known = truths();
  const changed = () => {
    const now = truths();
    events.push({ e: 'state', state: copy(state) });
    for (const l of now) if (!known.includes(l)) events.push({ e: 'toast', kind: 'truth', id: l });
    known = now;
  };
  const news = (h: string) => { if (state.news && h !== state.hero) add(state.news, h); };
  const enter = () => { state.talk = null; events.push({ e: 'scene', scene: state.scene, from: state.from }); };
  const play = (steps: Step[]) => {
    for (const s of steps) {
      if (typeof s === 'string') {
        const i = s.indexOf(':');
        events.push({ e: 'say', who: s.slice(0, i), key: s.slice(i + 1) });
      } else if ('set' in s) { add(state.flags, s.set); changed(); }
      else if ('give' in s && s.to && s.to !== state.hero) { add(state.others![s.to]!.items, s.give); news(s.to); changed(); }
      else if ('give' in s) { if (add(state.items, s.give)) events.push({ e: 'toast', kind: 'item', id: s.give }); changed(); }
      else if ('lose' in s) { state.items = state.items.filter((i) => i !== s.lose); changed(); }
      else if ('note' in s) { if (add(state.notes, s.note)) events.push({ e: 'toast', kind: 'note', id: s.note }); changed(); }
      else if ('lie' in s) {
        if (add(state.lies, s.lie)) events.push({ e: 'toast', kind: isTrue(ep, state, s.lie) ? 'truth' : 'lie', id: s.lie });
        known = truths();
        changed();
      } else if ('go' in s) { state.from = state.scene; state.scene = s.go; state.talk = null; events.push({ e: 'scene', scene: s.go, from: state.from, ...(s.by ? { by: s.by } : {}) }); changed(); }
      else if ('walk' in s) events.push({ e: 'walk', to: s.walk });
      else if ('slide' in s) events.push({ e: 'slide', to: s.slide });
      else if ('anim' in s) events.push({ e: 'anim', actor: s.actor, name: s.anim });
      else if ('mood' in s) events.push({ e: 'mood', name: s.mood });
      else if ('sfx' in s) events.push({ e: 'sfx', name: s.sfx });
      else if ('music' in s) events.push({ e: 'music', name: s.music });
      else if ('dark' in s) events.push({ e: 'dark', on: s.dark });
      else if ('talk' in s) { state.talk = s.talk; changed(); }
      else if ('act' in s) {
        const at = ep.chapters![s.act]!;
        Object.assign(state, { act: s.act, scene: at.scene, from: at.from ?? 'start', flags: [...(at.flags ?? []), ...state.flags.filter((f) => ep.recall?.flags.includes(f))], items: [...at.items], talk: null, said: [], turns: {},
          ...(at.hero ? { hero: at.hero, others: settled(at.others ?? {}), news: [] } : { hero: undefined, others: undefined, news: undefined }) });
        known = truths();
        events.push({ e: 'act', act: s.act }, { e: 'scene', scene: state.scene, from: state.from });
        changed();
        play(at.script);
      }
      else if ('hero' in s) {
        if (s.hero === state.hero) continue;
        const { [s.hero]: to, ...rest } = state.others!;
        if (!to) throw new Error(`Héros absent : ${s.hero}`);
        state.others = { ...rest, [state.hero!]: { scene: state.scene, from: state.from, items: state.items } };
        Object.assign(state, { hero: s.hero, scene: to.scene, from: to.from, items: to.items, news: state.news!.filter((h) => h !== s.hero) });
        enter();
        changed();
      } else if ('move' in s) {
        if (s.move === state.hero) { state.from = state.scene; state.scene = s.to; enter(); }
        else { const o = state.others![s.move]!; o.from = o.scene; o.scene = s.to; news(s.move); }
        changed();
      } else if ('news' in s) { news(s.news); changed(); }
      else if ('cast' in s) {
        const { [s.as ?? '']: me, ...rest } = settled(s.cast);
        if (me) Object.assign(state, { hero: s.as, others: rest, news: [], ...me });
        else for (const k of ['hero', 'others', 'news'] as const) delete state[k];
        if (me) enter();
        changed();
      }
      else if ('end' in s) { state.done = true; state.talk = null; changed(); }
      else if ('if' in s) play(check(state, s.if) ? s.then : s.else ?? []);
      else if ('turn' in s) {
        const n = state.turns[s.turn] ?? 0;
        state.turns[s.turn] = n + 1;
        play(s.of[Math.min(n, s.of.length - 1)]!);
      }
    }
  };
  play(script);
  events.push({ e: 'state', state: copy(state) });
  return { state, events };
}

/** Une sauvegarde n'est reprise que si elle correspond encore au contenu de l'épisode. */
export function validState(ep: Episode, s: unknown): s is State {
  const x = s as State;
  const placed = (scene: string, items: unknown) => !!ep.scenes[scene] && Array.isArray(items) && items.every((i) => ep.items[i]);
  return !!x && x.v === 1 && (!x.hero || !!ep.heroes?.[x.hero] && !!x.others && Object.entries(x.others).every(([h, o]) => ep.heroes![h] && placed(o.scene, o.items))) 
    && placed(x.scene, x.items) && Array.isArray(x.flags)
    && Array.isArray(x.lies) && x.lies.every((l) => ep.lies[l]) && Array.isArray(x.notes) && Array.isArray(x.said)
    && !!x.turns && (x.talk === null || !!ep.dialogues[x.talk]);
}
