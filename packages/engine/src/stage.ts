import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';
import { type Episode, type LabelSpec, type SceneSpec, type State, check } from './core.ts';
import { FINE, labelFont, paintLabel } from './paint.ts';
import { Rig, type RigData } from './rig.ts';

export const W = 2560;
export const H = 1440;

/** Adresses des images d'un épisode, telles que l'outil de construction les a nommées. */
export interface EpisodeAssets {
  /** « scenes/hd/arret-fond.webp » donne une adresse. */
  urls: Record<string, string>;
  rigs: Record<string, RigData>;
  props: Record<string, [number, number]>;
}

const PLANES = ['fond', 'decor', 'avant', 'nuit'] as const;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** L'écran : décors, personnages, marche. Il ne décide de rien dans l'histoire. */
export class Stage {
  private app = new Application();
  private world = new Container();
  private planes: Partial<Record<(typeof PLANES)[number], Sprite>> = {};
  private dusk = 0;
  private people = new Container();
  private actors = new Map<string, Rig>();
  private props: { sprite: Sprite; when?: string; shake?: string; shaking: boolean; at: [number, number] }[] = [];
  private labels: { text: Sprite; when?: string }[] = [];
  private spec!: SceneSpec;
  private sceneId = '';
  private hero!: Rig;
  private heroId: string | undefined;
  private path: { x: number; y: number; from: [number, number]; size: number; done: () => void } | null = null;
  private quality = 'hd';
  /** Le compagnon : où il roule tout seul, et s’il attend le prochain pas d’Odilon. */
  private pal: Rig | null = null;
  private slideTo: [number, number] | null = null;
  private parked = false;
  private held = false;
  /** Le paysage qui défile, et la secousse d’un coup de frein. */
  private trail: Sprite | null = null;
  private miles = 0;
  private jerk = 0;
  /** L'aiguille de l'applaudimètre : où elle est, et où les bravos la poussent (de 0 à 1). */
  private needle: Graphics | null = null;
  private claps = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  onStep: () => void = () => {};

  constructor(private ep: Episode, private assets: EpisodeAssets, private t: (key: string) => string) {}

  get renderer(): string { return this.app.renderer.name; }

  async init(host: HTMLElement) {
    const size = () => ({ w: Math.max(1, host.clientWidth), h: Math.max(1, host.clientHeight) });
    const { w, h } = size();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w * dpr <= 1500) this.quality = 'sd';
    // WebGL d'abord, partout ; à défaut, le dessin Canvas simple.
    await this.app.init({ width: w, height: h, resolution: dpr, autoDensity: true, antialias: false, background: '#211a26', preference: ['webgl', 'canvas'] });
    host.prepend(this.app.canvas);
    this.app.canvas.setAttribute('aria-hidden', 'true');
    this.app.stage.addChild(this.world);
    const fit = () => { const s = size(); this.app.renderer.resize(s.w, s.h); this.world.scale.set(s.w / W); };
    new ResizeObserver(fit).observe(host);
    fit();
    this.app.ticker.add((tick) => this.update(Math.min(0.05, tick.deltaMS / 1000)));
  }

  /** Images d'un lieu, en AVIF si le navigateur le lit, sinon en WebP. */
  private list(id: string): string[] {
    const s = this.ep.scenes[id]!;
    const scene = s.art ?? id;
    return [
      ...PLANES.map((p) => `scenes/${this.quality}/${scene}-${p}`).filter((n) => this.assets.urls[`${n}.avif`]),
      ...s.props.map((p) => `props/${p.image}`),
      ...new Set([...(this.ep.heroes ? Object.values(this.ep.heroes).map((h) => h.rig) : []), 'odilon', ...Object.values(s.actors).map((a) => a.rig), ...(this.ep.companion ? [this.ep.companion.rig] : [])].map((r) => `rigs/${r}`)),
    ];
  }
  private known = new Set<string>();
  private async fetch(names: string[]) {
    for (const n of names) if (!this.known.has(n)) {
      this.known.add(n);
      Assets.add({ alias: n, src: [this.assets.urls[`${n}.avif`]!, this.assets.urls[`${n}.webp`]!] });
    }
    await Assets.load(names);
  }
  load(scene: string) { return this.fetch(this.list(scene)); }
  /** Les autres lieux se chargent pendant que l'on joue. */
  preload() { void Assets.backgroundLoad([]); for (const s of Object.keys(this.ep.scenes)) void this.load(s).catch(() => {}); }

  private rig(kind: string, shadow = { odilon: 170, barnabe: 260, maire: 230, grimbert: 210 }[kind] ?? 170) {
    return new Rig(kind, this.assets.rigs[kind]!, Assets.get<Texture>(`rigs/${kind}`), shadow);
  }

  async enter(state: State, spot?: [number, number]) {
    const id = state.scene;
    await Promise.all([this.load(id), this.ready(id)]);
    this.path?.done();
    this.path = null;
    for (const l of this.labels) l.text.texture.destroy(true);
    this.labels = [];
    for (const c of this.world.removeChildren()) c.destroy({ children: true });
    this.sceneId = id;
    this.spec = this.ep.scenes[id]!;
    this.people = new Container({ sortableChildren: true });
    const art = this.spec.art ?? id;
    this.planes = Object.fromEntries(PLANES.filter((p) => this.assets.urls[`scenes/${this.quality}/${art}-${p}.avif`]).map((p) => {
      const s = new Sprite(Assets.get<Texture>(`scenes/${this.quality}/${art}-${p}`));
      s.anchor.set(0.5);
      s.position.set(W / 2, H / 2);
      s.setSize(W, H);
      return [p, s];
    }));
    const over = new Container();
    const top = new Container();
    this.props = this.spec.props.map((p) => {
      const sprite = new Sprite(Assets.get<Texture>(`props/${p.image}`));
      sprite.position.set(...this.assets.props[p.image]!);
      if (p.z !== undefined) { sprite.zIndex = p.z; this.people.addChild(sprite); } else (p.top ? top : over).addChild(sprite);
      return { sprite, when: p.when, shake: p.shake, shaking: false, at: this.assets.props[p.image]! };
    });
    this.labels = this.spec.labels.map((l) => {
      const text = new Sprite(this.paint(l));
      text.anchor.set(0.5);
      text.scale.set(1 / FINE);
      text.position.set(...l.at);
      text.angle = l.angle ?? 0;
      if (l.z !== undefined) { text.zIndex = l.z; this.people.addChild(text); } else (l.top ? top : over).addChild(text);
      return { text, when: l.when };
    });
    this.actors.clear();
    for (const [name, a] of Object.entries(this.spec.actors)) {
      const r = this.rig(a.rig, a.upside ? 0 : a.shadow);
      if (a.mirror) r.facing = -1;
      if (a.upside) r.flip = -1;
      r.position.set(...a.at);
      r.size = a.scale;
      r.zIndex = a.at[1];
      this.actors.set(name, r);
      this.people.addChild(r);
    }
    this.hero = this.rig(this.ep.heroes?.[state.hero ?? '']?.rig ?? 'odilon', 170);
    this.heroId = state.hero;
    this.actors.set('odilon', this.hero);
    this.people.addChild(this.hero);
    this.place(...(spot ?? this.spec.enter[state.from] ?? Object.values(this.spec.enter)[0]!));
    this.hero.facing = this.hero.x < W / 2 ? 1 : -1;
    this.hero.visible = !this.spec.close;
    this.pal = null; this.slideTo = null; this.parked = false;
    if (this.ep.companion && !this.spec.close) {
      const c = this.ep.companion;
      this.pal = this.rig(c.rig, c.shadow);
      this.actors.set(c.id, this.pal);
      this.people.addChild(this.pal);
      const back = this.hero.x - this.hero.facing * c.gap;
      const [x0, , x1] = this.spec.walk;
      this.pal.position.set(back < x0 - 160 || back > x1 + 160 ? this.hero.x + this.hero.facing * c.gap : back, this.hero.y + 12);
    }
    this.needle = null; this.claps = 0;
    if (this.spec.meter) {
      const { at, length } = this.spec.meter;
      this.needle = new Graphics().moveTo(0, 14).lineTo(0, -length).stroke({ width: 15, color: 0x2a2236, cap: 'round' }).moveTo(0, 8).lineTo(0, -length + 4).stroke({ width: 6, color: 0xc0392b, cap: 'round' });
      this.needle.position.set(...at);
      this.needle.angle = -64;
      over.addChild(this.needle);
    }
    this.trail = null;
    if (this.spec.travel && this.planes.fond) {
      const s = (this.trail = new Sprite(this.planes.fond.texture));
      s.anchor.set(0.5); s.setSize(W + 2, H); s.position.set(W * 1.5, H / 2);
    }
    const { fond, decor, avant, nuit } = this.planes;
    this.world.addChild(...[fond, this.trail, decor, over, this.people, avant, nuit, top].filter((c) => !!c));
    this.sync(state);
    if (nuit) nuit.alpha = this.dusk;
  }

  /** Met l'image en accord avec l'histoire. */
  sync(state: State) {
    if (state.scene !== this.sceneId || state.hero !== this.heroId) return;
    this.dusk = this.spec.night && check(state, this.spec.night) ? this.spec.dusk ?? 1 : 0;
    for (const p of this.props) {
      p.sprite.visible = check(state, p.when);
      p.shaking = !!p.shake && check(state, p.shake);
      p.sprite.position.set(...p.at);
    }
    for (const l of this.labels) l.text.visible = check(state, l.when);
    for (const d of this.ep.hero ?? []) this.hero.dress(d.piece, check(state, d.when), d);
    if (this.pal) {
      const c = this.ep.companion!;
      this.pal.visible = check(state, c.when);
      this.held = !!c.held && check(state, c.held);
      for (const d of c.dress ?? []) this.pal.dress(d.piece, check(state, d.when), d);
      this.follow(0);
    }
    for (const [name, a] of Object.entries(this.spec.actors)) {
      const r = this.actors.get(name)!;
      r.visible = check(state, a.when);
      for (const d of a.dress ?? []) r.dress(d.piece, check(state, d.when), d);
    }
  }

  private place(x: number, y: number) {
    const [, y0, , y1] = this.spec.walk;
    this.hero.position.set(x, y);
    this.hero.zIndex = y;
    this.hero.size = lerp(this.spec.depth[0], this.spec.depth[1], clamp((y - y0) / (y1 - y0), 0, 1));
  }

  get spot(): [number, number] { return [Math.round(this.hero.x), Math.round(this.hero.y)]; }

  /** Marche jusqu'à un point du sol. « free » : un script peut l'emmener plus loin que le sol. */
  walk(x: number, y: number, free = false): Promise<void> {
    if (this.spec.close) return Promise.resolve();
    const [x0, y0, x1, y1] = this.spec.walk;
    if (!free) { x = clamp(x, x0, x1); y = clamp(y, y0, y1); }
    this.path?.done();
    if (Math.hypot(x - this.hero.x, y - this.hero.y) < 6) { this.path = null; this.hero.walking = false; return Promise.resolve(); }
    if (Math.abs(x - this.hero.x) > 4) this.hero.facing = x > this.hero.x ? 1 : -1;
    this.hero.walking = true;
    this.parked = false;
    return new Promise((done) => { this.path = { x, y, from: [this.hero.x, this.hero.y], size: this.hero.size, done }; });
  }

  /** Termine tout de suite la marche en cours. */
  hurry() { if (this.path) { const p = this.path; this.arrive(p); } }
  private arrive(p: NonNullable<Stage['path']>) {
    this.path = null;
    this.hero.walking = false;
    if (p.y >= this.spec.walk[1]) this.place(p.x, p.y);
    else { this.hero.position.set(p.x, p.y); this.hero.zIndex = p.y; this.hero.size = this.spec.far ?? this.hero.size; this.hero.visible = false; }
    p.done();
  }

  /** Le compagnon roule tout seul jusqu’à un point. */
  slide(x: number, y: number) { if (this.pal) { this.slideTo = [x, y]; if (this.calm) this.follow(9); } }
  /** Le public applaudit, de 1 à 5 : l'aiguille monte, puis retombe. */
  clap(force: number) { this.claps = Math.max(this.claps, force / 5 + 0.35); }
  /** Un coup de frein : tout le décor fait un pas en avant. */
  jolt() { if (!this.calm) this.jerk = 1; }
  /** Où est le compagnon, ou bien où il va s’arrêter. */
  get pet(): [number, number] { return this.slideTo ?? (this.pal ? [this.pal.x, this.pal.y] : [0, 0]); }
  private follow(dt: number) {
    const p = this.pal, c = this.ep.companion;
    if (!p || !c) return;
    p.size = this.hero.size * c.scale;
    if (this.held) {
      p.position.set(this.hero.x + this.hero.facing * 215 * this.hero.size, this.hero.y - 235 * this.hero.size);
      p.zIndex = this.hero.y + 1;
      this.slideTo = null;
      return;
    }
    const far = this.hero.x - p.x;
    const to: [number, number] | null = this.slideTo ?? (!this.parked && Math.abs(far) > c.gap ? [this.hero.x - Math.sign(far) * c.gap, this.hero.y + 12] : null);
    if (c.walks) p.walking = !!to;
    if (to) {
      if (c.walks) p.facing = Math.abs(to[0] - p.x) > 4 ? (to[0] > p.x ? 1 : -1) : this.hero.facing;
      const left = Math.hypot(to[0] - p.x, to[1] - p.y), go = (this.slideTo ? 1100 : 900) * dt;
      if (left <= go) { p.position.set(...to); if (this.slideTo) { this.slideTo = null; this.parked = true; } }
      else p.position.set(p.x + ((to[0] - p.x) / left) * go, p.y + ((to[1] - p.y) / left) * go);
      p.rotation = this.calm || c.walks || left <= go ? 0 : Math.sin(p.x / 26) * 0.025;
    }
    p.zIndex = p.y;
  }

  look(x: number) { if (Math.abs(x - this.hero.x) > 20) this.hero.facing = x > this.hero.x ? 1 : -1; }
  mood(name: string) { this.hero.setMood(name); }
  anim(actor: string, name: string) { return this.actors.get(actor)?.play(name) ?? Promise.resolve(); }
  talk(actor: string | null) { for (const [n, r] of this.actors) r.talking = n === actor; this.hero.chatter = actor === 'sacoche'; }

  /** Où placer la bulle d'un personnage (unités de scène). */
  mouth(actor: string): [number, number] {
    if (this.spec.close && (actor === 'odilon' || actor === 'sacoche')) return this.spec.close;
    if (actor === 'odilon') return [this.hero.x, this.hero.y - 960 * this.hero.size];
    if (actor === 'sacoche') return [this.hero.x + this.hero.facing * 190 * this.hero.size, this.hero.y - 560 * this.hero.size];
    if (this.pal && actor === this.ep.companion!.id) return [this.pal.x, this.pal.y - this.ep.companion!.head * this.pal.size];
    const a = this.spec.actors[actor];
    return a ? [a.at[0], a.at[1] + (a.upside ? a.head : -a.head)] : this.spec.pipe && actor === 'tube' ? this.spec.pipe : [W / 2, 300];
  }
  /** Celui-là parle la tête en bas : sa bulle se place dessous. */
  upside(actor: string) { return !!this.spec.actors[actor]?.upside; }
  /** La voix des absents sort du tube, s'il y en a un. */
  get pipe() { return this.spec.pipe ? 'tube' : null; }
  visibleActor(names: string[], state: State) { const c = this.ep.companion; return names.find((n) => n === 'sacoche' || n === c?.id && check(state, c.when) || this.spec.actors[n] && check(state, this.spec.actors[n]!.when)) ?? null; }

  private paint(l: LabelSpec) { return Texture.from(paintLabel(this.t(l.key), l), true); }
  /** Une police n'est chargée que pour les alphabets utilisés : on attend celui des panneaux avant de peindre. */
  private ready(scene: string) { return Promise.all(this.ep.scenes[scene]!.labels.map((l) => document.fonts.load(labelFont(l, 40), this.t(l.key)))); }
  /** Repeint les panneaux après un changement de langue. */
  async retitle() {
    const id = this.sceneId;
    await this.ready(id);
    if (id !== this.sceneId) return;
    for (const [i, l] of this.spec.labels.entries()) {
      const s = this.labels[i]!.text;
      const old = s.texture;
      s.texture = this.paint(l);
      old.destroy(true);
    }
  }

  private stepIn = 0;
  private update(dt: number) {
    if (!this.hero) return;
    if (this.path) {
      const p = this.path;
      const dx = p.x - this.hero.x;
      const dy = p.y - this.hero.y;
      const left = Math.hypot(dx, dy * 1.8);
      const go = 760 * dt;
      if (left <= go) this.arrive(p);
      else {
        const nx = this.hero.x + (dx / left) * go;
        const ny = this.hero.y + (dy / left) * go;
        if (p.y >= this.spec.walk[1]) this.place(nx, ny);
        else {
          const k = Math.hypot(nx - p.from[0], ny - p.from[1]) / Math.hypot(p.x - p.from[0], p.y - p.from[1]);
          this.hero.position.set(nx, ny); this.hero.zIndex = ny; this.hero.size = lerp(p.size, this.spec.far ?? p.size, k);
        }
        if ((this.stepIn -= dt) <= 0) { this.stepIn = 0.33; this.onStep(); }
      }
    }
    this.follow(dt);
    for (const r of this.actors.values()) if (r.visible) r.update(dt);
    if (!this.calm) for (const p of this.props) if (p.shaking && p.sprite.visible) p.sprite.position.set(p.at[0] + (Math.random() - 0.5) * 7, p.at[1] + (Math.random() - 0.5) * 7);
    if (this.needle) {
      this.claps = Math.max(0, this.claps - dt * 0.3);
      const to = Math.min(1, this.claps) * 128 - 64 + (this.calm || !this.claps ? 0 : Math.sin(this.claps * 90) * 3);
      this.needle.angle += (to - this.needle.angle) * Math.min(1, dt * 7);
    }
    const { fond, avant, nuit } = this.planes;
    if (nuit) { nuit.alpha += (this.dusk - nuit.alpha) * Math.min(1, dt * 2.5); nuit.visible = nuit.alpha > 0.01; }
    if (this.jerk > 0) { this.jerk = Math.max(0, this.jerk - dt * 1.1); this.world.x = (Math.sin(this.jerk * 40) * 9 - 26 * Math.sin(this.jerk * Math.PI)) * this.jerk * this.world.scale.x; }
    if (!this.calm) {
      // Un peu de profondeur : le fond suit moins vite, le premier plan plus vite.
      const k = clamp(this.hero.x / W - 0.5, -0.5, 0.5);
      if (fond && this.trail) {
        // Le train avance : deux ciels bout à bout, qui se suivent.
        this.miles = (this.miles + this.spec.travel! * dt * (1 - this.jerk * 0.8)) % W;
        fond.setSize(W + 2, H);
        fond.x = W / 2 - this.miles;
        this.trail.x = fond.x + W;
      } else if (fond) { fond.setSize(W * 1.02, H * 1.02); fond.x += (W / 2 + k * 34 - fond.x) * Math.min(1, dt * 3); }
      if (avant) { avant.setSize(W * 1.04, H * 1.04); avant.x += (W / 2 - k * 70 - avant.x) * Math.min(1, dt * 3); }
    }
  }
}
