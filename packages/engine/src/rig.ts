import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';

interface Node { n: string; p: [number, number]; c: (Node | number)[]; }
export interface RigData { frames: number[][]; tree: Node; }

const INK = 0x211a26;

/** Un personnage en pièces : chaque pièce tourne autour de son point d'attache. */
export class Rig extends Container {
  private parts = new Map<string, Container>();
  private body = new Container();
  private clock = Math.random() * 10;
  private arms: string[] = [];
  private blink = 2;
  private phase = 0;
  private act: { name: string; t: number; len: number; done: () => void } | null = null;
  private mood = 'poli';
  private moods: { name: string; mood: string; part: Container }[] = [];
  talking = false;
  walking = false;
  facing: 1 | -1 = 1;
  size = 1;
  /** -1 : la tête en bas. */
  flip: 1 | -1 = 1;
  /** Sa sacoche parle : l’écho y remue. */
  chatter = false;
  private shaking = new Set<string>();

  constructor(readonly kind: string, data: RigData, sheet: Texture, shadow: number) {
    super();
    if (shadow) this.addChild(new Graphics().ellipse(0, 4, shadow, shadow * 0.14).fill({ color: INK, alpha: 0.32 }));
    this.addChild(this.body);
    const build = (node: Node, into: Container) => {
      for (const c of node.c) {
        if (typeof c === 'number') {
          const [x, y, w, h, ox, oy] = data.frames[c] as [number, number, number, number, number, number];
          const s = new Sprite(new Texture({ source: sheet.source, frame: new Rectangle(x, y, w, h) }));
          s.position.set(ox - node.p[0], oy - node.p[1]);
          into.addChild(s);
        } else {
          const part = new Container();
          part.position.set(c.p[0] - node.p[0], c.p[1] - node.p[1]);
          into.addChild(part);
          const [name, mood] = c.n.split('@') as [string, string?];
          if (mood) this.moods.push({ name, mood, part });
          else this.parts.set(name, part);
          build(c, part);
        }
      }
    };
    build(data.tree, this.body);
    this.arms = [...this.parts.keys()].filter((n) => n.startsWith('bras-') && !['bras-tampon', 'bras-lettre', 'bras-bougie', 'bras-contrat'].includes(n));
    this.setMood('poli');
  }

  setMood(mood: string) {
    this.mood = mood;
    for (const m of this.moods) {
      m.part.visible = m.mood === mood;
      const base = this.parts.get(m.name);
      if (base) base.visible = !this.moods.some((o) => o.name === m.name && o.mood === mood);
    }
  }

  dress(piece: string, on: boolean, look: { hide?: boolean; tint?: number; shake?: boolean }) {
    const p = this.parts.get(piece);
    if (!p) return;
    if (look.hide) p.visible = !on;
    if (look.shake) { if (on) this.shaking.add(piece); else if (this.shaking.delete(piece)) p.rotation = 0; }
    if (look.tint !== undefined) p.tint = on ? look.tint : 0xffffff;
  }

  play(name: string): Promise<void> {
    this.act?.done();
    return new Promise((done) => { this.act = { name, t: 0, len: name === 'signe' ? 1.1 : 0.7, done }; });
  }

  update(dt: number) {
    this.clock += dt;
    const t = this.clock;
    const turn = (name: string, r: number) => { const p = this.parts.get(name); if (p) p.rotation = r; };
    const wave = (speed: number, amount: number, shift = 0) => Math.sin(t * speed + shift) * amount;

    this.scale.set(this.size * this.facing, this.size * this.flip);
    this.body.scale.y = 1 + wave(2.2, 0.006);
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.8 + Math.random() * 3.5;
    const lid = this.blink < 0 ? 0.12 : 1;
    this.parts.get('yeux')?.scale.set(1, lid);
    for (const m of this.moods) if (m.name === 'yeux') m.part.scale.set(1, lid);
    const speech = this.talking ? Math.abs(Math.sin(t * 11)) : 0;

    if (this.parts.has('echarpe-pan') && this.parts.has('jambe-avant')) {
      this.phase += this.walking ? dt * 9.5 : 0;
      const step = this.walking ? Math.sin(this.phase) : 0;
      turn('jambe-avant', step * 0.5);
      turn('jambe-arriere', -step * 0.5);
      this.body.y = this.walking ? -Math.abs(Math.cos(this.phase)) * 16 : 0;
      this.body.rotation = this.walking ? 0.035 : 0;
      turn('manteau', step * 0.025);
      turn('sacoche', wave(2, 0.01) + step * 0.05);
      turn('bras-arriere', wave(1.7, 0.02) - step * 0.09 + speech * 0.05);
      turn('echarpe-pan', wave(2.4, 0.07) + (this.walking ? 0.12 : 0));
      turn('tete', wave(1.5, 0.012) + speech * 0.03 + (this.mood === 'mensonge' ? wave(23, 0.012) : 0));
      turn('moustache', speech * 0.12);
      const hit = this.act?.name === 'frappe' ? Math.sin(Math.min(1, this.act.t / this.act.len) * Math.PI) : 0;
      turn('bras-avant', wave(1.9, 0.02, 1) + step * 0.08 - hit * 0.7);
    } else if (this.kind === 'barnabe') {
      turn('barbe', wave(1.1, 0.02) + speech * 0.03);
      turn('tete', speech * 0.025);
      turn('chapeau', wave(1.1, 0.006) + speech * 0.03);
      turn('moustache', speech * 0.1);
      turn('sourcil', this.talking ? -0.12 : 0);
      turn('bras-stop', wave(1.6, 0.025) + speech * 0.06);
      turn('lierre', wave(0.9, 0.012));
      const nest = this.parts.get('nid');
      if (nest) nest.rotation = Math.sin(t * 0.7) > 0.96 ? wave(24, 0.1) : 0;
    } else if (this.kind === 'ernestine') {
      turn('tete', wave(2.35, 0.03) + speech * 0.02);
      this.parts.get('bouche')?.scale.set(1, 1 + speech * 0.35);
      turn('poule', wave(4.7, 0.05));
    } else if (this.kind === 'chevre') {
      turn('queue', Math.sin(t * 0.8) > 0 ? wave(15, 0.2) : 0);
      turn('machoire', (this.talking ? speech : (Math.sin(t * 7) + 1) / 2) * 0.12);
      turn('papier', wave(7, 0.06));
      turn('oreille', Math.sin(t * 1.3) > 0.9 ? wave(20, 0.2) : 0);
      turn('tete', wave(1.2, 0.025));
      const k = this.act?.name === 'signe' ? Math.sin(Math.min(1, this.act.t / this.act.len) * Math.PI) : 0;
      turn('patte-1', k * 0.9);
    } else {
      // Les villageois partagent les mêmes gestes ; chacun n'a que les pièces qui le concernent.
      turn('tete', wave(1.3, 0.016) + speech * 0.03);
      turn('moustache', speech * 0.07);
      this.parts.get('bouche')?.scale.set(1, 1 + speech * 0.5);
      turn('sourcils', this.talking ? -0.06 : 0);
      for (const arm of ['bras-tampon', 'tampon']) turn(arm, wave(1.1, 0.02) - speech * 0.05);
      turn('bras-lettre', wave(1.4, 0.02) + wave(17, 0.005));
      turn('bras-bougie', wave(1.2, 0.012));
      turn('bras-contrat', wave(1, 0.008));
      turn('contrat', wave(0.9, 0.02));
      turn('bonnet-pan', wave(1.2, 0.05) + speech * 0.04);
      turn('cles', wave(2.1, 0.07));
      turn('aiguilles', this.talking ? wave(3, 0.35) : wave(0.5, 0.06));
      turn('bouee', wave(1.3, 0.05));
      // Les visages sur écran : un seul est visible, tous clignent et parlent.
      for (const face of ['alerte', 'triste']) { this.parts.get(`yeux-${face}`)?.scale.set(1, lid); this.parts.get(`bouche-${face}`)?.scale.set(1, 1 + speech * 0.5); }
      // Un bras sans geste à lui se balance à peine, chacun à son rythme.
      this.arms.forEach((arm, i) => turn(arm, wave(1 + i * 0.13, 0.018, i) + speech * (i % 2 ? 0.04 : -0.04)));
      this.body.y = this.act ? -Math.sin(Math.min(1, this.act.t / this.act.len) * Math.PI) * 36 : 0;
      this.parts.get('bougies')?.scale.set(1, 1 + wave(9, 0.018));
      const steam = this.parts.get('vapeur');
      if (steam) { steam.skew.x = wave(1.6, 0.12); steam.alpha = 0.75 + wave(1.1, 0.25); }
    }
    for (const piece of this.shaking) turn(piece, wave(34, 0.045));
    this.parts.get('echo')?.scale.set(1, 1 + (this.chatter ? Math.abs(Math.sin(t * 11)) * 0.16 : wave(2.6, 0.02)));
    if (this.act && (this.act.t += dt) >= this.act.len) { const { done } = this.act; this.act = null; done(); }
  }
}
