import { type Action, type Choice, type Episode, type Event, type State, type Verb, LIDS, VERBS, choices, goals, hotspots, isTrue, newGame, perform, validState } from './core.ts';
import type { I18n } from './i18n.ts';
import { type Measure, actOf, progress } from './progress.ts';
import { Sound } from './audio.ts';
import { drawInk, inkify, lettering, seedOf, type Shape } from './ink.ts';
import { type EpisodeAssets, H, Stage, W } from './stage.ts';

type Child = Node | string | null | false | undefined;
/** Fabrique un élément. Le texte est toujours posé comme du texte, jamais comme du HTML. */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', props: Record<string, unknown> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v as EventListener);
    else if (k.includes('-') || k === 'role') n.setAttribute(k, String(v));
    else (n as unknown as Record<string, unknown>)[k] = v;
  }
  n.append(...kids.filter((c): c is Node | string => !!c));
  return n;
}

const ink = <T extends HTMLElement>(shape: Shape, n: T, line?: number): T => inkify(n, { shape, line, seed: seedOf(n.textContent || n.className) });
const btn = (cls: string, go: () => void, text: string, props: Record<string, unknown> = {}) => ink('papier', el('button', `od-btn ${cls}`, { onclick: go, ...props }, text));

interface Prefs { lang?: string; music: boolean; fx: boolean; auto: boolean; plain: boolean; }
/** `next` : la scène que le joueur était en train de regarder. On la rejoue à la reprise, depuis l'état d'avant. */
interface Save { state: State; spot: [number, number]; /** Où se tiennent les héros que l'on ne dirige pas. */ spots?: Record<string, [number, number]>; next?: Action | { start: string | null }; /** Temps de jeu, en secondes. */ played?: number; }

const store = {
  get<T>(key: string): T | null { try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; } },
  /** Faux si le navigateur refuse d'écrire : on joue alors sans sauvegarde, et on le dit. */
  set(key: string, v: unknown): boolean { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } },
};

/** Les épisodes disponibles, dans l'ordre, et comment passer de l'un à l'autre. */
export interface Library { episodes: { id: string; name: Record<string, string> }[]; open(id: string): void; }

/** Relie l'histoire, l'écran et les mains du joueur. */
export class Game {
  private state!: State;
  private stage: Stage;
  private sound: Sound;
  private prefs: Prefs;
  private busy = false;
  private skip: (() => void) | null = null;
  private held: string | null = null;
  private bagOpen = false;
  private run = 0;
  private unread = false;
  private warned = false;
  private spots: Record<string, [number, number]> = {};
  /** Pour la mesure : début de la partie, actions tentées depuis la dernière avancée, étapes et pistes déjà vues. */
  private since = Date.now();
  private tries = 0;
  private seen = new Set<string>();

  private frame = el('div', 'od-frame');
  private view = el('div', 'od-view');
  private zones = el('div', 'od-zones');
  private hint = el('div', 'od-hint', { 'aria-hidden': 'true' });
  private bubble = el('div', 'od-bubble', { role: 'status', 'aria-live': 'polite', hidden: true });
  private talkBox = el('div', 'od-talk', { hidden: true });
  private hud = el('div', 'od-hud');
  private toasts = el('div', 'od-toasts', { 'aria-live': 'polite' });
  private pop: HTMLElement | null = null;
  private sheet: HTMLElement | null = null;

  constructor(private root: HTMLElement, private ep: Episode, private assets: EpisodeAssets, private i18n: I18n, private library?: Library, private measure?: Measure) {
    this.prefs = { music: true, fx: true, auto: true, plain: false, ...store.get<Prefs>('odilon.prefs') };
    if (this.prefs.lang && i18n.langs.includes(this.prefs.lang)) i18n.lang = this.prefs.lang;
    this.namePage();
    this.measure?.about({ locale: i18n.lang });
    this.sound = new Sound(this.prefs.music, this.prefs.fx);
    this.stage = new Stage(ep, assets, this.t);
    this.stage.onStep = () => this.sound.play('pas');
  }

  private t = (key: string, vars?: Record<string, string>) => this.i18n.t(key, vars);
  private namePage() { document.documentElement.lang = this.i18n.lang; document.title = this.t('titre.serie'); }
  private get saveKey() { return `odilon.save.${this.ep.id}`; }
  private item = (id: string) => this.t(`objet.${id}`);
  private icon = (id: string) => el('img', '', { src: this.assets.urls[`items/${id}.webp`], alt: '', draggable: false });
  private picture(name: string) {
    const src = (q: string, f: string) => this.assets.urls[`scenes/${q}/${name}.${f}`]!;
    const p = el('picture', 'od-picture');
    for (const f of ['avif', 'webp']) p.append(el('source', '', { type: `image/${f}`, srcset: `${src('sd', f)} 1280w, ${src('hd', f)} 2560w`, sizes: '100vw' }));
    p.append(el('img', '', { src: src('hd', 'webp'), alt: '' }));
    return p;
  }

  async start() {
    this.root.className = 'od-root';
    this.root.classList.toggle('od-plain', this.prefs.plain);
    this.view.append(this.zones, this.hint, this.hud, this.toasts, this.bubble, this.talkBox);
    this.frame.append(this.view);
    this.root.replaceChildren(this.frame, el('p', 'od-turn', {}, this.t('ui.tourner')));
    this.view.addEventListener('click', (e) => this.background(e));
    document.addEventListener('keydown', (e) => this.key(e));
    this.titleScreen();
    try {
      await Promise.all([this.stage.init(this.view), ...['40px Galindo', '600 40px "Shantell Sans Variable"', '600 40px Caveat'].map((f) => document.fonts.load(f, 'Aé'))]);
      this.root.dataset.renderer = this.stage.renderer;
    } catch (e) {
      console.error(e);
      this.measure?.track('game_failed', { webgl: !!el('canvas').getContext('webgl2') });
      this.root.append(el('p', 'od-error', { role: 'alert' }, this.t('ui.erreur')));
      return;
    }
    this.stage.preload();
    this.root.dataset.ready = '1';
    this.measure?.track('game_ready', { renderer: this.stage.renderer, touch: matchMedia('(pointer: coarse)').matches, load_ms: Math.round(performance.now()) });
  }

  // ——— écrans ———

  private titleScreen() {
    this.run++;
    this.skip?.();
    this.closePop();
    this.view.classList.remove('od-dark', 'od-fade', 'od-iris');
    this.sound.scene('titre');
    const saved = store.get<Save>(this.saveKey);
    const usable = !!saved && validState(this.ep, saved.state);
    const old = usable && !saved.state.done ? saved : null;
    // L'épisode a changé depuis la sauvegarde : plutôt que de tout perdre, on repart du début de l'acte.
    const act = saved && !usable ? this.reached(saved) : 0;
    const acts = this.ep.acts ?? [];
    const seen = Math.max(store.get<number>(this.actKey) ?? 0, this.reached(saved));
    store.set(this.actKey, seen);
    const fresh = (chapter?: string) => {
      if (!old && !act) return void this.begin(null, chapter);
      const ask = el('div', 'od-ask', { role: 'alertdialog', 'aria-label': this.t('ui.recommencer') }, el('p', '', {}, this.t('ui.recommencer')),
        btn('', () => void this.begin(null, chapter), this.t('ui.oui')), btn('od-main', () => ask.remove(), this.t('ui.non')));
      ink('papier', ask);
      menu.append(ask);
      ask.querySelector<HTMLElement>('.od-main')!.focus();
    };
    const menu = el('div', 'od-titlemenu', {},
      old && btn('od-main', () => void this.begin(old), this.t('ui.continuer')),
      act > 0 && btn('od-main', () => void this.begin(null, acts[act]), this.t('ui.continuer')),
      btn(old || act ? '' : 'od-main', () => fresh(), this.t(old || act ? 'ui.nouvelle' : 'ui.jouer')),
      // Un acte ne se rejoue qu'après y être arrivé.
      seen > 0 && btn('', () => {
        const list = el('div', 'od-ask', { role: 'dialog', 'aria-label': this.t('ui.actes') }, el('p', '', {}, this.t('ui.actes')),
          ...acts.slice(0, seen + 1).map((a, i) => btn('', () => { list.remove(); fresh(i ? a : undefined); }, this.t(`acte.${a}.menu`))),
          btn('od-main', () => list.remove(), this.t('ui.fermer'), { 'data-close': '1' }));
        menu.append(ink('papier', list));
        list.querySelector('button')!.focus();
      }, this.t('ui.actes')),
      btn('', () => this.settings(true), this.t('ui.reglages')));
    const episodes = this.library?.episodes ?? [];
    if (episodes.length > 1) menu.append(btn('', () => {
      const list = el('div', 'od-ask', { role: 'dialog', 'aria-label': this.t('ui.episodes') }, el('p', '', {}, this.t('ui.episodes')),
        ...episodes.map((e) => btn('', () => (e.id === this.ep.id ? list.remove() : this.library!.open(e.id)), this.episodeName(e.id), { 'data-episode': e.id, ...(e.id === this.ep.id ? { 'aria-current': 'true' } : {}) })),
        btn('od-main', () => list.remove(), this.t('ui.fermer'), { 'data-close': '1' }));
      menu.append(ink('papier', list));
      list.querySelector('button')!.focus();
    }, this.t('ui.episodes'), { 'data-episodes': '1' }));
    this.show(el('section', 'od-title', {}, this.picture('titre-image'), this.i18n.has('titre.panneau') && lettering(el('span', 'od-gate'), this.t('titre.panneau'), 0.6),
      el('div', `od-titletext ${this.ep.nightTitle ? 'od-night' : ''}`, {}, el('p', 'od-over', {}, this.t('titre.serie')), lettering(el('h1'), this.t('titre.nom')), el('p', 'od-part', {}, `${this.t('titre.episode')} · ${this.t('titre.partie')}`), menu)));
  }

  private episodeName(id: string) {
    const { name } = this.library!.episodes.find((e) => e.id === id)!;
    return name[this.i18n.lang] ?? name.en ?? Object.values(name)[0]!;
  }

  private show(screen: HTMLElement | null) {
    this.sheet?.remove();
    this.sheet = screen;
    if (screen) this.frame.append(screen);
    this.view.inert = !!screen;
  }

  private async begin(save: Save | null, chapter: string | null = new URLSearchParams(location.search).get('chapitre')) {
    this.sound.start();
    this.show(el('p', 'od-wait', { role: 'status' }, this.t('ui.chargement')));
    this.held = null; this.bagOpen = false;
    this.spots = save?.spots ?? {};
    const run = ++this.run;
    while (!this.root.dataset.ready) await new Promise((r) => setTimeout(r, 50));
    let { state, next } = save ?? { state: null, next: { start: chapter } };
    let game: { state: State; events: Event[] };
    try {
      game = !next ? { state: state!, events: [] } : 'start' in next ? newGame(this.ep, next.start, this.recalled()) : perform(this.ep, state!, next);
      if (next && 'start' in next) state = null;
    } catch { game = { state: state!, events: [] }; next = undefined; }
    this.state = game.state;
    this.since = Date.now() - (save?.played ?? 0) * 1000;
    this.tries = 0;
    this.seen = new Set([`scene:${game.state.scene}`]);
    this.measure?.track(save ? 'game_resume' : 'game_start', { act: actOf(this.ep, game.state), ...(save ? { elapsed_s: this.played } : {}) });
    // À l'écran, on part de l'état d'avant le prologue ; il se met à jour au fil des répliques.
    const first: State = state ?? { ...game.state, notes: [] };
    await this.stage.enter(first, save?.spot);
    if (run !== this.run) return;
    this.sound.scene(this.tune(first));
    this.show(null);
    this.save(next && { state: first, next });
    void navigator.storage?.persist?.().catch(() => false);
    await this.play(game.events);
  }

  private save(during?: Pick<Save, 'state' | 'next'>) {
    if (!this.state) return;
    const ok = store.set(this.saveKey, { state: this.state, spot: this.stage.spot, ...(this.state.hero ? { spots: this.spots } : {}), played: this.played, ...during } satisfies Save);
    store.set(this.actKey, Math.max(store.get<number>(this.actKey) ?? 0, this.reached({ state: this.state })));
    if (!ok && !this.warned) { this.warned = true; this.toast(this.t('ui.sans_sauvegarde'), 'lieu'); }
  }
  private get played() { return Math.round((Date.now() - this.since) / 1000); }
  private get actKey() { return `odilon.act.${this.ep.id}`; }
  /** Rang de l'acte d'une sauvegarde, 0 pour le premier. */
  private reached(save: Pick<Save, 'state'> | null) { return Math.max(0, (this.ep.acts ?? []).indexOf(save?.state?.act ?? '')); }

  /** Ce que l'on a répondu dans un autre épisode, s'il a été joué sur cet appareil. */
  private recalled() { const r = this.ep.recall; const flags = r && store.get<Save>(`odilon.save.${r.from}`)?.state?.flags; return Array.isArray(flags) ? flags : []; }

  /** Une copie de la partie, à garder ou à ouvrir sur un autre appareil. */
  private exportSave() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ odilon: this.ep.id, ...store.get<Save>(this.saveKey) })], { type: 'application/json' }));
    el('a', '', { href: url, download: `${this.ep.id}-${new Date().toISOString().slice(0, 10)}.odilon.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  private async importSave(file: File): Promise<boolean> {
    try {
      const { odilon, state, spot, spots, next, played } = JSON.parse(await file.text()) as Save & { odilon: string };
      if (odilon !== this.ep.id || !validState(this.ep, state) || !Array.isArray(spot) || spot.length !== 2 || !spot.every(Number.isFinite)) return false;
      return store.set(this.saveKey, { state, spot, spots, next, played: Number.isFinite(played) ? played : 0 } satisfies Save);
    } catch { return false; }
  }

  /** Le carton entre deux actes. */
  private async card(act: string, run: number) {
    this.show(el('section', 'od-end', {}, el('h1', '', {}, this.t(`acte.${act}.titre`)), el('p', '', {}, this.t(`acte.${act}.texte`)), btn('od-main', () => this.skip?.(), this.t('ui.continuer'))));
    this.sheet!.querySelector('button')!.focus();
    await new Promise<void>((done) => { this.skip = () => { this.skip = null; done(); }; });
    if (run === this.run) this.show(null);
  }

  private endScreen() {
    const n = this.ep.lies ? this.state.lies.filter((l) => isTrue(this.ep, this.state, l)).length : 0;
    const all = this.library?.episodes ?? [];
    const next = all[all.findIndex((e) => e.id === this.ep.id) + 1];
    this.show(el('section', 'od-end', {}, el('h1', '', {}, this.t('fin.titre')), el('p', '', {}, this.t('fin.texte')), n > 0 && el('p', 'od-count', {}, this.t('fin.bilan', { n: String(n) })),
      next && btn('od-main', () => this.library!.open(next.id), this.t('ui.suivant', { nom: this.episodeName(next.id) }), { 'data-next': next.id }),
      btn(next ? '' : 'od-main', () => this.titleScreen(), this.t('ui.titre'))));
    this.sheet!.querySelector('button')!.focus();
  }

  // ——— histoire ———

  private async act(a: Action, target?: { stand: [number, number]; look: number }) {
    if (this.busy) return;
    this.busy = true;
    this.spoken = {};
    const run = this.run;
    this.closePop();
    this.held = null;
    this.talkBox.hidden = true;
    this.refresh();
    if (target) {
      this.skip = () => this.stage.hurry();
      await this.stage.walk(...target.stand);
      this.skip = null;
      if (run !== this.run) return;
      this.stage.look(target.look);
    }
    const before = this.state;
    const r = perform(this.ep, before, a);
    this.state = r.state;
    this.follow(before, r.events);
    this.save({ state: before, next: a });
    await this.play(r.events);
  }

  /** La musique du lieu, ou celle du héros quand ils sont plusieurs. */
  private tune = (s: State) => this.ep.heroes?.[s.hero ?? '']?.music ?? this.ep.scenes[s.scene]!.music;
  /** La lettre des répliques de celui que l'on dirige. */
  private me = (s: State) => this.ep.heroes?.[s.hero ?? '']?.speaker ?? 'o';

  /** Où en est le joueur : la dernière étape d'une visite est l'endroit où il s'est arrêté, `tries` dit si c'était difficile. */
  private follow(before: State, events: Event[]) {
    this.tries++;
    const act = actOf(this.ep, this.state);
    for (const step of progress(this.ep, before, this.state, events)) {
      if (this.seen.has(step)) continue;
      this.seen.add(step);
      this.measure?.track('step', { step, act, tries: this.tries, elapsed_s: this.played });
      this.tries = 0;
    }
    if (this.state.done && !before.done) this.measure?.track('game_complete', { act, duration_s: this.played });
  }

  private async play(events: Event[]) {
    const run = this.run;
    const last = this.state;
    this.busy = true;
    this.refresh();
    let shown = events.length ? { ...last } : last;
    for (const [i, e] of events.entries()) {
      if (run !== this.run) return;
      if (e.e === 'say') await this.say(e.who, e.key, shown);
      else if (e.e === 'state') { shown = e.state; this.stage.sync(e.state); }
      else if (e.e === 'scene') {
        const cut = e.by ? 'od-iris' : 'od-fade';
        if (e.by) this.sound.play('lorgnette');
        this.view.classList.add(cut);
        await this.wait(e.by ? 520 : 320);
        // L'état qui suit dit qui l'on dirige maintenant.
        const next = events[i + 1];
        const now = next?.e === 'state' ? next.state : { ...last, scene: e.scene, from: e.from };
        await this.stage.enter(now, shown.hero !== now.hero && now.hero ? this.kept(now) : undefined);
        this.sound.scene(this.tune(now));
        this.view.classList.remove(cut);
        this.toast(this.t(`lieu.${this.ep.scenes[e.scene]!.art ?? e.scene}`), 'lieu');
      } else if (e.e === 'walk') { this.skip = () => this.stage.hurry(); await this.stage.walk(...e.to, true); this.skip = null; }
      else if (e.e === 'dark') { this.view.classList.toggle('od-dark', e.on); await this.wait(900); }
      else if (e.e === 'act') await this.card(e.act, run);
      else if (e.e === 'anim') void this.stage.anim(e.actor, e.name);
      else if (e.e === 'slide') { this.stage.slide(...e.to); this.sound.play('roulettes'); await this.wait(700); }
      else if (e.e === 'mood') this.stage.mood(e.name);
      else if (e.e === 'sfx') { if (e.name === 'frein') this.stage.jolt(); if (e.name.startsWith('bravo')) this.stage.clap(+e.name.slice(5)); this.sound.play(e.name); await this.wait(e.name === 'pas' ? 0 : 420); }
      else if (e.e === 'music') this.sound.scene(e.name);
      else if (e.e === 'toast') {
        const nom = e.kind === 'item' ? this.item(e.id) : e.kind === 'note' ? '' : this.t(`mensonge.${e.id}.dit`);
        this.toast(this.t(`ui.toast_${e.kind}`, { nom }), e.kind, e.kind === 'item' ? e.id : undefined);
        this.sound.play(e.kind);
        if (e.kind !== 'item') this.unread = true;
      }
    }
    if (run !== this.run) return;
    this.busy = false;
    this.save();
    if (this.state.done) { await this.wait(500); if (run === this.run) this.endScreen(); return; }
    this.refresh();
    if (this.state.talk) this.talkMenu();
  }

  private wait(ms: number) {
    return new Promise<void>((done) => { const id = setTimeout(end, ms); const self = this; function end() { clearTimeout(id); self.skip = null; done(); } this.skip = end; });
  }

  private async say(who: string, key: string, state: State) {
    const text = this.t(key);
    const by = this.ep.speakers[who]!;
    const actor = this.stage.visibleActor(by.actors, state) ?? (who === this.me(state) ? 'odilon' : by.style ? null : this.stage.pipe);
    // Odilon regarde celui qui lui parle, et reste tourné vers lui pour répondre.
    if (actor && actor !== 'odilon' && actor !== 'sacoche' && actor !== 'tube') this.stage.look(this.stage.mouth(actor)[0]);
    const [x, y] = actor ? this.stage.mouth(actor) : [W / 2, 520];
    this.bubble.className = `od-bubble ${by.style ? `od-${by.style}` : ''}`;
    this.bubble.style.setProperty('--c', by.color);
    // Une note de bas de page, si la réplique en a une : elle arrive un peu après, en plus petit. Elle peut être vide.
    const foot = this.i18n.has(`${key}@note`) ? this.t(`${key}@note`) : null;
    this.bubble.replaceChildren(el('b', '', {}, this.t(`qui.${who}`), by.cocarde && this.cocarde(who, by.cocarde)), el('span', '', {}, text), foot === null ? '' : el('small', 'od-note', {}, `* ${foot}`));
    this.bubble.hidden = false;
    // La bulle reste entière à l'écran.
    const box = this.view.getBoundingClientRect();
    const b = this.bubble.getBoundingClientRect();
    const px = Math.max(8, Math.min(box.width - b.width - 8, (x / W) * box.width - b.width / 2));
    const up = !!actor && this.stage.upside(actor);
    const py = Math.max(8, Math.min(box.height - b.height - 8, (y / H) * box.height + (up ? 18 : -b.height - 18)));
    this.bubble.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
    // La queue de la bulle part vers la bouche de celui qui parle.
    const tx = Math.max(26, Math.min(b.width - 26, (x / W) * box.width - px));
    drawInk(this.bubble, { shape: by.style ? 'papier' : 'bulle', seed: seedOf(text), tail: actor ? { x: tx + (b.width / 2 - tx) * 0.22, tip: [tx, b.height + 17] } : null, up });
    this.stage.talk(actor);
    this.sound.duck(true);
    if (this.prefs.auto) await this.wait(1300 + text.length * 58 + (foot === null ? 0 : 1200 + foot.length * 58));
    else await new Promise<void>((done) => { this.skip = () => { this.skip = null; done(); }; });
    this.stage.talk(null);
    this.sound.duck(false);
    this.bubble.hidden = true;
  }

  /** Combien de phrases chacun a dites depuis la dernière question du joueur. */
  private spoken: Record<string, number> = {};
  /** La cocarde à côté du nom ; bleue, trois points disent où l'on en est : fausse, vraie, fausse. */
  private cocarde(who: string, color: 'rouge' | 'bleue') {
    const n = (this.spoken[who] = (this.spoken[who] ?? 0) + 1);
    const name = this.t(`ui.cocarde_${color}`, { n: String(n) });
    return el('i', `od-cocarde od-${color}`, { role: 'img', 'aria-label': name, title: name }, ...(color === 'bleue' ? [1, 2, 3].map((i) => el('u', i === n ? 'od-on' : '')) : []));
  }

  // ——— mains du joueur ———

  private background(e: MouseEvent) {
    if (this.skip) { this.skip(); return; }
    if (e.target !== this.view && e.target !== this.zones && !(e.target instanceof HTMLCanvasElement)) return;
    if (this.pop) { this.closePop(); return; }
    if (this.busy || this.state?.talk) return;
    if (this.held) { this.held = null; this.refresh(); return; }
    const r = this.view.getBoundingClientRect();
    void this.stage.walk(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H).then(() => { if (!this.busy) { this.save(); if (this.ep.companion) this.refresh(); } });
  }

  /** Où se tenait ce héros quand on l'a quitté, s'il n'a pas changé de lieu depuis. */
  private kept(s: State) { const at = this.spots[`${s.hero}/${s.scene}`]; this.spots = Object.fromEntries(Object.entries(this.spots).filter(([k]) => !k.startsWith(`${s.hero}/`))); return at; }
  private become(hero: string) {
    if (this.busy || this.state.talk || !this.state.others?.[hero]) return;
    this.spots[`${this.state.hero}/${this.state.scene}`] = this.stage.spot;
    void this.act({ t: 'hero', hero });
  }

  private key(e: KeyboardEvent) {
    if (this.sheet) { if (e.key === 'Escape') this.sheet.querySelector<HTMLElement>('[data-close]')?.click(); return; }
    if (this.skip && ['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); this.skip(); return; }
    if (e.key === 'Escape') { if (this.pop) this.closePop(); else if (this.held) { this.held = null; this.refresh(); } }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const hero = Object.keys(this.ep.heroes ?? {})[+e.key - 1];
    if (hero) this.become(hero);
    if (e.key === 'Tab' && !this.busy) this.view.classList.add('od-keys');
  }

  private verb(target: string, v: Verb) {
    const own = `verbe.${target}.${v}`;
    return this.t(this.i18n.has(own) ? own : `ui.${v}`);
  }

  private zoneMenu(id: string, at: HTMLElement, e: MouseEvent) {
    const h = hotspots(this.ep, this.state).find((x) => x.id === id)!;
    const target = h.follow ? { stand: this.stage.spot, look: this.stage.pet[0] } : { stand: h.stand, look: h.rect[0] + h.rect[2] / 2 };
    const name = this.t(`cible.${id}`);
    if (this.held) { void this.act({ t: 'item', item: this.held, on: id }, target); return; }
    const entries: [string, () => void][] = VERBS.filter((v) => h.verbs[v]).map((v) => [this.verb(id, v), () => void this.act({ t: 'verb', on: id, verb: v }, target)]);
    entries.push([this.t('ui.utiliser_objet'), () => {
      this.openPop(this.t('ui.choisir'), this.state.items.map((i) => [this.item(i), () => void this.act({ t: 'item', item: i, on: id }, target), i]), at);
    }]);
    this.openPop(name, entries, at, e);
  }

  private itemMenu(item: string, at: HTMLElement) {
    if (this.busy) return;
    if (this.held && this.held !== item) { void this.act({ t: 'combine', a: this.held, b: item }); return; }
    if (this.held === item) { this.held = null; this.refresh(); return; }
    const entries: [string, () => void][] = [[this.t('ui.look'), () => void this.act({ t: 'look', item })]];
    if (this.ep.items[item]!.use) entries.push([this.t(`usage.${item}`), () => void this.act({ t: 'use', item })]);
    entries.push([this.t('ui.avec'), () => { this.closePop(); this.held = item; this.refresh(); }]);
    this.openPop(this.item(item), entries, at);
  }

  private openPop(title: string, entries: [string, () => void, string?][], at: HTMLElement, e?: MouseEvent) {
    this.closePop();
    this.sound.play('clic');
    const pop = el('div', 'od-pop', { role: 'menu', 'aria-label': title }, el('p', '', {}, title),
      ...entries.map(([label, go, icon]) => el('button', '', { role: 'menuitem', onclick: (ev: Event_) => { ev.stopPropagation(); go(); } }, icon && this.icon(icon), label)));
    pop.addEventListener('keydown', (k) => {
      const all = [...pop.querySelectorAll('button')];
      const i = all.indexOf(document.activeElement as HTMLButtonElement);
      if (k.key === 'ArrowDown' || k.key === 'ArrowUp') { k.preventDefault(); all[(i + (k.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]!.focus(); }
    });
    this.view.append(ink('papier', pop));
    const v = this.view.getBoundingClientRect();
    const a = at.getBoundingClientRect();
    const p = pop.getBoundingClientRect();
    // Au clavier, un clic n'a pas de position : on se place au milieu de la cible.
    const x = e?.detail ? e.clientX : a.left + a.width / 2;
    const y = e?.detail ? e.clientY : a.top + a.height / 3;
    pop.style.left = `${Math.max(6, Math.min(v.width - p.width - 6, x - v.left - p.width / 2))}px`;
    pop.style.top = `${Math.max(6, Math.min(v.height - p.height - 6, y - v.top - 20))}px`;
    this.pop = pop;
    pop.querySelector('button')!.focus({ preventScroll: true });
  }
  private closePop() { this.pop?.remove(); this.pop = null; }

  private talkMenu() {
    const id = this.state.talk!;
    const said = (c: string) => this.state.said.includes(`${id}/${c}`);
    const all = choices(this.ep, this.state);
    const kind = this.ep.dialogues[id]!.grid;
    const grid = kind !== 'morceaux' && kind !== 'cartes' && all.some((c) => c.pick) ? kind : undefined;
    const pieces = all.filter((c) => c.piece);
    const bye = `choix.${id}.partir`;
    this.talkBox.classList.toggle('od-cartes', kind === 'cartes');
    this.talkBox.classList.toggle('od-withgrid', !!grid || pieces.length > 0);
    this.talkBox.replaceChildren(
      ...(grid ? [this.grid(id, grid, all.filter((c) => c.pick))] : []),
      ...(pieces.length ? [this.pieces(id, pieces, said)] : []),
      ...all.filter((c) => !c.piece && (!grid || !c.pick)).map((c) => {
        const lie = !!c.shut || (!!c.lie && !isTrue(this.ep, this.state, c.lie));
        // Une phrase barrée qui vient de devenir vraie : le trait s’efface sous les yeux.
        const free = !!c.lie && !lie && !this.freed.has(`${id}/${c.id}`);
        if (free) this.freed.add(`${id}/${c.id}`);
        const text = this.t(`choix.${id}.${c.id}`);
        const card = kind === 'cartes' && this.i18n.has(`choix.${id}.${c.id}@mot`) && el('q', '', {}, this.t(`choix.${id}.${c.id}@mot`));
        return ink('papier', el('button', `${lie ? 'od-lie' : ''} ${c.fib ? 'od-fib' : ''} ${c.quiet ? 'od-quiet' : ''} ${c.flip ? 'od-flip' : ''} ${c.hard ? 'od-dur' : ''} ${free ? 'od-libre' : ''} ${card ? 'od-carte' : ''} ${said(c.id) && !(c.lie && !lie) ? 'od-said' : ''}`, { 'data-choice': c.id, disabled: !!c.shut, onclick: () => void this.act({ t: 'say', choice: c.id }) }, c.flip && el('em', '', {}, this.t('ui.retourner')), lie || free ? el('s', '', {}, text) : c.hard ? el('span', '', {}, text) : text, card));
      }),
      ...(this.ep.dialogues[id]!.stay ? [] : [ink('papier', el('button', 'od-leave', { onclick: () => void this.act({ t: 'leave' }) }, this.t(this.i18n.has(bye) ? bye : grid === 'echo' ? 'ui.partir_echo' : id === 'montre' ? 'ui.partir_montre' : 'ui.partir')))]));
    this.talkBox.hidden = false;
    this.talkBox.querySelector<HTMLElement>('button:enabled')?.focus({ preventScroll: true });
  }
  /** Les phrases dont on a déjà vu le trait s'effacer. */
  private freed = new Set<string>();

  /** Ce que l’autre vient de dire, en morceaux : chacun se relève. Ceux déjà relevés pâlissent. */
  private pieces(id: string, all: Choice[], said: (c: string) => boolean): HTMLElement {
    const who = this.t(`qui.${Object.entries(this.ep.speakers).find(([, s]) => s.actors.includes(this.ep.dialogues[id]!.with))?.[0] ?? 'n'}`);
    const title = this.t('ui.morceaux', { nom: who });
    return ink('papier', el('div', 'od-grid od-morceaux', { role: 'group', 'aria-label': title }, el('p', 'od-gridtitle', {}, title),
      el('div', 'od-saying', {}, ...all.map((c) => el('button', said(c.id) ? 'od-said' : '', { 'data-choice': c.id, onclick: () => void this.act({ t: 'say', choice: c.id }) }, this.t(`choix.${id}.${c.id}`))))));
  }

  /** La moitié gauche et la moitié droite choisies en dernier, pour chaque planchette. */
  private picked: Record<string, [string, string]> = {};
  /** Une réponse à composer : quoi dire et de combien ouvrir le couvercle, ou quel début avec quelle fin. */
  private grid(id: string, kind: 'echo' | 'paires', all: Choice[]): HTMLElement {
    const echo = kind === 'echo';
    const lefts = [...new Set(all.map((c) => c.pick![0]))];
    const rights = echo ? LIDS.filter((l) => all.some((c) => c.pick![1] === l)) : [...new Set(all.map((c) => c.pick![1]))];
    const old = this.picked[id];
    let left = old && lefts.includes(old[0]) ? old[0] : lefts[0]!;
    let right = old && rights.includes(old[1]) ? old[1] : echo ? 'quart' : rights[0]!;
    const box = el('div', `od-grid od-${kind}`, { role: 'group' });
    const draw = (focus?: string) => {
      this.picked[id] = [left, right];
      const pick = (side: 0 | 1, v: string, on: boolean, ...kids: Child[]) => ink('papier', el('button', on ? 'od-on' : '', { [side ? 'data-fin' : 'data-debut']: v, 'aria-pressed': String(on), onclick: (e: MouseEvent) => {
        e.stopPropagation(); this.sound.play('clic');
        if (side) right = v; else left = v;
        draw(`[data-${side ? 'fin' : 'debut'}="${v}"]`);
      } }, ...kids));
      const phrase = (v: string) => {
        const text = this.t(`choix.${id}.${v}`);
        if (!echo || v !== left) return [text];
        const back = this.t(`choix.${id}.${v}@${right}`).replace('… ', '');
        return back ? [text.slice(0, text.length - back.length), el('mark', '', {}, text.slice(text.length - back.length))] : [text];
      };
      const title = this.t(echo ? 'ui.echo_titre' : `choix.${id}.titre`);
      box.setAttribute('aria-label', title);
      const c = all.find((x) => x.pick![0] === left && x.pick![1] === right);
      const go = ink('papier', el('button', 'od-go', { 'data-go': '1', disabled: !c, onclick: () => c && void this.act({ t: 'say', choice: c.id }) }, this.t(echo ? 'ui.crier' : `choix.${id}.coller`)));
      const heard = echo && (this.t(`choix.${id}.${left}@${right}`) || this.t('ui.echo_rien'));
      // Le fond encré reste en place : il n'est redessiné que si le panneau change de taille.
      const paper = box.querySelector(':scope > .od-ink');
      box.replaceChildren(...(paper ? [paper] : []), el('p', 'od-gridtitle', {}, title),
        el('div', 'od-lefts', {}, !echo && el('em', '', {}, this.t(`choix.${id}.debuts`)), ...lefts.map((v) => pick(0, v, v === left, ...phrase(v)))),
        el('div', 'od-rights', {}, !echo && el('em', '', {}, this.t(`choix.${id}.fins`)), ...rights.map((v) => pick(1, v, v === right, this.t(echo ? `ui.echo_${v}` : `choix.${id}.${v}`)))),
        el('div', 'od-out', {}, el('p', '', { 'aria-live': 'polite' }, echo ? `${this.t('ui.echo_entendra')} ${heard}` : `${this.t(`choix.${id}.${left}`)} ${this.t(`choix.${id}.${right}`)}`.replace('… …', '…')), go));
      if (focus) box.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    };
    draw();
    return ink('papier', box);
  }

  private refresh() {
    if (!this.state) return;
    const free = !this.busy && !this.state.talk;
    this.view.classList.toggle('od-busy', this.busy);
    this.view.classList.toggle('od-talking', !!this.state.talk);
    this.view.classList.toggle('od-holding', !!this.held);
    this.hint.textContent = this.held ? this.t('ui.sur', { objet: this.item(this.held) }) : '';
    this.zones.replaceChildren(...(free ? hotspots(this.ep, this.state) : []).map((h) => {
      const name = this.t(`cible.${h.id}`);
      const say = (on: boolean) => { this.hint.textContent = on ? (this.held ? `${this.t('ui.sur', { objet: this.item(this.held) }).replace('…', '')} ${name}` : name) : this.held ? this.t('ui.sur', { objet: this.item(this.held) }) : ''; };
      const b = el('button', 'od-zone', { 'aria-label': name, 'data-id': h.id, onclick: (e: MouseEvent) => { e.stopPropagation(); if (this.pop) this.closePop(); this.zoneMenu(h.id, b, e); }, onpointerenter: () => say(true), onpointerleave: () => say(false), onfocus: () => say(true), onblur: () => say(false) });
      const [px, py] = h.follow ? this.stage.pet : [0, 0];
      const [x, y, w, hh] = [h.rect[0] + px, h.rect[1] + py, h.rect[2], h.rect[3]];
      Object.assign(b.style, { left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(hh / H) * 100}%` });
      return b;
    }));
    const tool = (cls: string, label: string, go: () => void, icon: string, on = false) =>
      ink('papier', el('button', `od-tool ${cls}`, { 'aria-label': label, title: label, 'aria-pressed': String(on), onclick: (e: MouseEvent) => { e.stopPropagation(); if (this.skip) this.skip(); go(); } }, el('span', '', { 'aria-hidden': 'true' }, icon), el('em', '', {}, label)));
    this.hud.replaceChildren(
      tool('od-bag', this.t('ui.sacoche'), () => { this.closePop(); this.bagOpen = !this.bagOpen; this.refresh(); }, '', this.bagOpen),
      tool(`od-book ${this.unread ? 'od-new' : ''}`, this.t('ui.carnet'), () => this.notebook(), ''),
      ...(this.bagOpen && !this.state.talk ? [ink('cuir', el('div', 'od-items', {}, ...this.state.items.map((i) => {
        const b = el('button', this.held === i ? 'od-held' : '', { 'aria-label': this.item(i), title: this.item(i), 'data-item': i, onclick: (e: MouseEvent) => { e.stopPropagation(); if (this.skip) { this.skip(); return; } this.itemMenu(i, b); } }, this.icon(i));
        return b;
      })))] : []),
      ...(this.state.others && !this.state.talk ? [el('div', 'od-heroes', { role: 'group', 'aria-label': this.t('ui.heros') }, ...Object.keys(this.ep.heroes!).filter((h) => h === this.state.hero || this.state.others![h]).map((h) => {
        const news = this.state.news?.includes(h);
        const name = this.t(`qui.${this.ep.heroes![h]!.speaker}`);
        return ink('papier', el('button', news ? 'od-new' : '', { 'data-hero': h, 'aria-pressed': String(h === this.state.hero), 'aria-label': news ? `${name}, ${this.t('ui.nouveau')}` : name, title: name, onclick: (e: MouseEvent) => { e.stopPropagation(); if (this.skip) { this.skip(); return; } this.closePop(); this.become(h); } }, this.icon(`portrait_${h}`)));
      }))] : []),
      el('div', 'od-right', {},
        tool('od-eye', this.t('ui.indices'), () => { this.view.classList.add('od-reveal'); setTimeout(() => this.view.classList.remove('od-reveal'), 2500); }, '?'),
        tool('od-gear', this.t('ui.reglages'), () => this.settings(false), '≡')));
  }

  private toast(text: string, kind: string, item?: string) {
    const n = ink('etiquette', el('p', `od-toast od-t-${kind}`, {}, item && this.icon(item), text));
    this.toasts.append(n);
    while (this.toasts.childElementCount > 2) this.toasts.firstElementChild!.remove();
    setTimeout(() => n.remove(), 4200);
  }

  private notebook() {
    this.unread = false;
    const close = () => { this.show(null); this.refresh(); this.hud.querySelector<HTMLElement>('.od-book')?.focus(); };
    const lies = this.state.lies.map((l) => {
      const ok = isTrue(this.ep, this.state, l);
      const says = this.t(`mensonge.${l}.dit`);
      return el('li', ok ? 'od-true' : '', {}, el(ok ? 'span' : 's', '', {}, says), el('small', '', {}, this.t(`mensonge.${l}.${ok ? 'vrai' : 'faux'}`)));
    });
    // Ce qui reste à trouver ; la piste ne se lit que si on la demande.
    const todo = goals(this.ep, this.state).flatMap((l) => [el('h2', '', {}, this.t(`but.${l.id}.titre`)), el('ul', 'od-goals', {}, ...l.goals.map(({ id, hint }) => {
      const key = `but.${l.id}.${id}`;
      return hint ? el('li', '', {}, el('span', '', {}, this.t(`${key}.nom`)), el('details', '', { ontoggle: () => this.hinted(`goal:${l.id}.${id}`, hint) }, el('summary', '', {}, this.t('ui.piste')), el('small', '', {}, this.t(`${key}.${hint}`))))
        : el('li', 'od-true', {}, el('span', '', {}, this.t(`${key}.fait`)));
    }))]);
    const empty = () => el('li', 'od-empty', {}, this.t('ui.vide'));
    this.show(el('section', 'od-notebook', { role: 'dialog', 'aria-label': this.t('ui.carnet') }, this.picture('carnet-image'),
      el('div', 'od-page od-left', { tabIndex: 0 }, ...todo, el('h2', '', {}, this.t('ui.mensonges')), el('ul', '', {}, ...(lies.length ? lies : [empty()]))),
      el('div', 'od-page od-rightpage', { tabIndex: 0 }, el('h2', '', {}, this.t('ui.observations')), el('ul', '', {}, ...(this.state.notes.length ? [...this.state.notes].reverse().map((n) => el('li', '', {}, this.t(`note.${n}`))) : [empty()]))),
      btn('od-main od-close', close, this.t('ui.fermer'), { 'data-close': '1' })));
    this.sheet!.querySelector<HTMLElement>('[data-close]')!.focus();
  }

  /** Une piste lue compte une fois, même si le joueur rouvre le carnet. */
  private hinted(step: string, hint: string) {
    if (this.seen.has(`${step}/${hint}`)) return;
    this.seen.add(`${step}/${hint}`);
    this.measure?.track('hint', { step, hint, act: actOf(this.ep, this.state) });
  }

  private settings(fromTitle: boolean) {
    const back = () => { if (fromTitle) this.titleScreen(); else { this.show(null); this.refresh(); } };
    const keep = () => { store.set('odilon.prefs', this.prefs); this.sound.musicOn = this.prefs.music; this.sound.fxOn = this.prefs.fx; this.sound.apply(); this.root.classList.toggle('od-plain', this.prefs.plain); };
    const toggle = (k: 'music' | 'fx' | 'auto' | 'plain', label: string) => el('label', '', {}, el('input', '', { type: 'checkbox', checked: this.prefs[k], onchange: (e: globalThis.Event) => { this.prefs[k] = (e.target as HTMLInputElement).checked; keep(); } }), this.t(label));
    const langs = this.i18n.langs.length > 1 && el('label', '', {}, this.t('ui.langue'), el('select', '', {
      onchange: (e: globalThis.Event) => {
        const from = this.i18n.lang;
        this.prefs.lang = this.i18n.lang = (e.target as HTMLSelectElement).value;
        this.measure?.about({ locale: this.i18n.lang });
        this.measure?.track('language_change', { from, to: this.i18n.lang });
        this.namePage();
        keep();
        if (!fromTitle) void this.stage.retitle();
        this.settings(fromTitle);
      },
    }, ...this.i18n.langs.map((l) => el('option', '', { value: l, selected: l === this.i18n.lang }, new Intl.DisplayNames([l], { type: 'language' }).of(l) ?? l))));
    const visits = this.measure && el('label', '', { title: this.t('ui.mesure_note') }, el('input', '', { type: 'checkbox', checked: this.measure.on, disabled: this.measure.blocked, onchange: (e: globalThis.Event) => { this.measure!.on = (e.target as HTMLInputElement).checked; } }), el('span', '', {}, this.t('ui.mesure'), el('small', '', {}, this.t('ui.mesure_note'))));
    const told = el('p', '', { role: 'status', hidden: true });
    const file = el('input', '', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
      const ok = !!file.files?.[0] && await this.importSave(file.files[0]);
      told.textContent = this.t(ok ? 'ui.importe' : 'ui.importe_non');
      told.hidden = false;
      file.value = '';
    } });
    this.show(el('section', 'od-settings', { role: 'dialog', 'aria-label': this.t('ui.reglages') }, ink('papier', el('div', '', {}, el('h2', '', {}, this.t('ui.reglages')),
      toggle('music', 'ui.musique'), toggle('fx', 'ui.sons'), toggle('auto', 'ui.auto'), toggle('plain', 'ui.simple'), langs, visits,
      document.fullscreenEnabled && btn('', () => void (document.fullscreenElement ? document.exitFullscreen() : this.root.requestFullscreen()), this.t('ui.pleinecran')),
      el('div', 'od-copy', {},
        store.get(this.saveKey) !== null && btn('', () => this.exportSave(), this.t('ui.exporter')),
        fromTitle && btn('', () => file.click(), this.t('ui.importer')), file, told),
      !fromTitle && btn('', () => this.titleScreen(), this.t('ui.titre')),
      btn('od-main', back, this.t('ui.fermer'), { 'data-close': '1' })))));
    this.sheet!.querySelector<HTMLElement>('[data-close]')!.focus();
  }
}
type Event_ = globalThis.Event;
