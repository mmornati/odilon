/**
 * Musique et bruitages fabriqués par le navigateur : aucun fichier à télécharger.
 * Une seule valse continue ; chaque lieu fait entendre ses instruments, et l'on passe de l'un à l'autre en fondu.
 */
type Layer = 'basse' | 'harpe' | 'clarinette' | 'basson' | 'tambour' | 'cuivres' | 'rails' | 'accordeon' | 'tenue' | 'jouet' | 'orgue' | 'boite' | 'envers' | 'vibra' | 'frappe' | 'derniere' | 'ampoule';

const MIX: Record<string, Partial<Record<Layer, number>>> = {
  titre: { basse: 0.7, harpe: 0.7, clarinette: 0.5 },
  arret: { basse: 0.6, harpe: 0.45, clarinette: 0.6 },
  porte: { basse: 0.7, harpe: 0.25, basson: 0.7, tambour: 0.6 },
  place: { basse: 0.65, harpe: 0.4, clarinette: 0.45, basson: 0.4, tambour: 0.35 },
  auberge: { basse: 0.45, harpe: 0.85 },
  beffroi: { harpe: 0.4, clarinette: 0.4 },
  fournil: { basse: 0.6, clarinette: 0.55, tambour: 0.2 },
  poste: { harpe: 0.4, basson: 0.5 },
  mairie: { basse: 0.6, basson: 0.7, tambour: 0.3 },
  nuit: { harpe: 0.55, basson: 0.35 },
  plage: { basse: 0.5, harpe: 0.6, clarinette: 0.55 },
  hotel: { basse: 0.5, harpe: 0.7, basson: 0.45 },
  phare: { harpe: 0.5, basson: 0.45, clarinette: 0.2 },
  robots: { basse: 0.65, basson: 0.6, tambour: 0.6, harpe: 0.2 },
  accueil: { basse: 0.4, tambour: 0.7, clarinette: 0.35 },
  zone: { harpe: 0.75, clarinette: 0.25 },
  silence: { basse: 0.2, harpe: 0.12 },
  belvedere: { basse: 0.2, harpe: 0.45, clarinette: 0.15 },
  fanfare: { basse: 0.9, tambour: 1, basson: 0.7, clarinette: 0.7, cuivres: 0.9 },
  salon: { basse: 0.5, harpe: 0.5, basson: 0.4, cuivres: 0.2 },
  toit: { basse: 0.5, harpe: 0.4, clarinette: 0.4, tambour: 0.3 },
  milieu: { harpe: 0.55, basse: 0.3, basson: 0.25 },
  duo: { harpe: 0.8, clarinette: 0.7, basson: 0.7, basse: 0.5 },
  quai_nuit: { basse: 0.3, harpe: 0.45, clarinette: 0.45 },
  train: { rails: 0.7, basse: 0.45, clarinette: 0.5, harpe: 0.2 },
  couloir: { rails: 0.8, basse: 0.35, basson: 0.4 },
  wagon7: { rails: 0.45, accordeon: 0.8, basse: 0.5, clarinette: 0.25 },
  dehors: { rails: 0.5, tenue: 0.7 },
  machine: { rails: 1.1, basse: 0.6, basson: 0.6, tambour: 0.5 },
  aube: { basse: 0.5, harpe: 0.6, clarinette: 0.6, accordeon: 0.35 },
  manege: { orgue: 0.8, basse: 0.5, tambour: 0.2 },
  manege_doux: { orgue: 0.5, basse: 0.4, harpe: 0.3 },
  jouet: { jouet: 0.8, basse: 0.18 },
  jouet_nuit: { jouet: 0.45, harpe: 0.2 },
  paille: { boite: 0.8, harpe: 0.12 },
  deux: { orgue: 0.6, jouet: 0.7, basse: 0.5, tambour: 0.2 },
  bobard: { envers: 0.8, basse: 0.6, tambour: 0.45, cuivres: 0.3 },
  bobard_dedans: { envers: 0.5, basse: 0.45, harpe: 0.3 },
  bobard_scene: { envers: 0.35, basse: 0.6, tambour: 0.8, cuivres: 0.45 },
  bobard_nuit: { envers: 0.3, harpe: 0.3 },
  bains: { vibra: 0.8, basse: 0.25, harpe: 0.2 },
  poli: { basse: 0.55, harpe: 0.75, clarinette: 0.5 },
  presse: { basse: 0.65, harpe: 0.3, clarinette: 0.5, tambour: 0.75 },
  menteur: { accordeon: 0.7, basse: 0.55, tambour: 0.15 },
  a_trois: { basse: 0.4, harpe: 0.5, clarinette: 0.35, accordeon: 0.5, tambour: 0.25 },
  a_deux: { basse: 0.4, harpe: 0.5, clarinette: 0.35, tambour: 0.25 },
  muet: {},
  bureau: { frappe: 0.7, basse: 0.6, clarinette: 0.6, basson: 0.4, harpe: 0.35 },
  bureau_nuit: { frappe: 0.3, basse: 0.35, harpe: 0.4, basson: 0.2 },
  boite_zero: { boite: 0.75, ampoule: 0.3 },
  bourdon: { ampoule: 1 },
  boite_entiere: { boite: 0.8, derniere: 1, harpe: 0.35, ampoule: 0.15 },
  bureau_entier: { frappe: 0.6, basse: 0.65, clarinette: 0.65, basson: 0.4, harpe: 0.5, boite: 0.35, derniere: 0.5, accordeon: 0.2 },
  bal: { basse: 0.7, harpe: 0.8, clarinette: 0.6, basson: 0.3 },
};
/** Le même air, à une autre allure : un galop, ou un tango dont l'accordéon joue un peu faux. */
const TEMPO: Record<string, number> = { presse: 0.6, menteur: 1.14 };
const TANGO = ['menteur', 'a_trois'];
/** Des lieux si bruyants que la musique se baisse pendant les répliques. */
const LOUD = ['fanfare'];
const LAYERS: Layer[] = ['basse', 'harpe', 'clarinette', 'basson', 'tambour', 'cuivres', 'rails', 'accordeon', 'tenue', 'jouet', 'orgue', 'boite', 'envers', 'vibra', 'frappe', 'derniere', 'ampoule'];
const BEAT = 60 / 132;
// Accords (notes MIDI) : huit mesures à trois temps, en la.
const CHORDS = [[45, 61, 64, 69], [40, 59, 64, 68], [42, 57, 61, 66], [38, 57, 62, 66], [45, 61, 64, 69], [47, 59, 62, 66], [40, 56, 62, 64], [45, 57, 61, 64]];
// [temps, durée, note]
const CLARINET: [number, number, number][] = [
  [0, 1, 76], [1, 0.5, 78], [1.5, 0.5, 76], [2, 1, 73], [3, 2, 71], [5, 0.5, 68], [5.5, 0.5, 71], [6, 1, 73], [7, 1, 69], [8, 0.5, 66], [8.5, 0.5, 68], [9, 2, 69],
  [12, 1, 76], [13, 0.5, 78], [13.5, 0.5, 80], [14, 1, 81], [15, 1.5, 78], [16.5, 0.5, 76], [17, 1, 74], [18, 1, 71], [19, 1, 74], [20, 1, 68], [21, 2, 69],
];
const BASSOON: [number, number, number][] = [
  [0, 0.4, 57], [1, 0.4, 57], [2, 0.4, 61], [3, 1.4, 59], [5, 0.4, 56], [6, 0.4, 54], [7, 0.4, 57], [8, 0.4, 61], [9, 1.6, 62],
  [12, 0.4, 57], [13, 0.4, 61], [14, 0.4, 64], [15, 1.4, 62], [17, 0.4, 59], [18, 0.4, 56], [19, 0.4, 59], [20, 0.4, 52], [21, 1.4, 57],
];
/** La même valse jouée depuis la fin : la fanfare d'une ville où tout se dit à l'envers. */
const ENVERS = CLARINET.map(([at, len, n]): [number, number, number] => [24 - at - len, len, n]);
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export class Sound {
  private ctx: AudioContext | null = null;
  private music!: GainNode;
  private fx!: GainNode;
  private layers = {} as Record<Layer, GainNode>;
  private noise!: AudioBuffer;
  private next = 0;
  private beat = 0;
  private place = 'titre';
  private low = false;

  constructor(public musicOn: boolean, public fxOn: boolean) {}

  /** Les navigateurs n'autorisent le son qu'après un premier geste. */
  start() {
    if (this.ctx) { this.ctx.resume().catch(() => {}); return; }
    try {
      const c = (this.ctx = new AudioContext());
      const out = c.createDynamicsCompressor();
      out.connect(c.destination);
      this.music = c.createGain(); this.music.connect(out);
      this.fx = c.createGain(); this.fx.connect(out);
      for (const l of LAYERS) { this.layers[l] = c.createGain(); this.layers[l].gain.value = 0; this.layers[l].connect(this.music); }
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.next = c.currentTime + 0.1;
      setInterval(() => this.schedule(), 60);
      document.addEventListener('visibilitychange', () => (document.hidden ? c.suspend() : c.resume()).catch(() => {})); // refusé quand la page se ferme : sans importance
      this.apply();
      this.scene(this.place);
    } catch { this.ctx = null; }
  }

  apply() {
    if (!this.ctx) return;
    this.music.gain.setTargetAtTime(this.musicOn ? (this.low && LOUD.includes(this.place) ? 0.12 : 0.32) : 0, this.ctx.currentTime, 0.1);
    this.fx.gain.setTargetAtTime(this.fxOn ? 0.55 : 0, this.ctx.currentTime, 0.02);
  }

  /** Quelqu’un parle. */
  duck(on: boolean) { if (this.low !== on) { this.low = on; this.apply(); } }

  scene(name: string) {
    this.place = name;
    if (!this.ctx) return;
    this.apply();
    for (const l of LAYERS) this.layers[l].gain.setTargetAtTime(MIX[name]?.[l] ?? 0, this.ctx.currentTime, 0.7);
  }

  private schedule() {
    const c = this.ctx!;
    const beat = BEAT * (TEMPO[this.place] ?? 1);
    const tango = TANGO.includes(this.place);
    if (c.state !== 'running') return;
    if (this.next < c.currentTime - 0.5) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.25) {
      const b = this.beat % 24;
      const chord = CHORDS[Math.floor(b / 3)]!;
      if (b % 3 === 0) { this.pluck(chord[0]!, this.next, 0.5, 0.9, this.layers.basse, 'triangle'); this.hit(this.next, 90, 0.5, this.layers.tambour); }
      else {
        for (const [i, n] of chord.slice(1).entries()) this.pluck(n, this.next + i * 0.022, 0.13, 0.7, this.layers.harpe, 'triangle');
        for (const n of chord.slice(1)) this.reed(n, this.next, 0.16, 0.07, this.layers.cuivres, 1900, 'sawtooth');
        for (const n of chord.slice(1)) this.reed(n, this.next, 0.22, 0.05, this.layers.accordeon, 2600, 'sawtooth');
        this.tap(this.next, 0.14, this.layers.tambour);
        if (b % 3 === 2) this.tap(this.next + beat / 2, 0.07, this.layers.tambour);
      }
      // Le train : deux coups, un silence, deux coups.
      if (b % 3 !== 1) for (const k of [0, 0.36]) { this.tap(this.next + k * beat, 0.3, this.layers.rails, 420, 0.07, 240); this.hit(this.next + k * beat, 70, 0.16, this.layers.rails); }
      // Au Bureau, quelqu'un tape à la machine, avec un retour de chariot toutes les quatre mesures ; près de la boîte, on entend l'ampoule.
      for (const k of [0, 0.25, 0.5, 0.75]) if ((b * 4 + k * 4) % 7 !== 3 && b % 12 !== 11) this.tap(this.next + k * beat, k ? 0.1 : 0.17, this.layers.frappe, 2400 + ((b * 3 + k * 8) % 5) * 260, 0.025);
      if (b % 12 === 11) { this.pluck(93, this.next, 0.09, 0.5, this.layers.frappe, 'sine'); this.tap(this.next + 0.12, 0.14, this.layers.frappe, 900, 0.3, 2200); }
      this.reed(43, this.next, beat * 1.02, 0.05, this.layers.ampoule, 420, 'sawtooth');
      // Dehors, une seule note tenue, et le vent.
      if (b % 12 === 0) { this.reed(57, this.next, beat * 11.5, 0.05, this.layers.tenue, 600, 'triangle'); this.tap(this.next, 0.1, this.layers.tenue, 500, beat * 6, 1200); }
      if (tango) {
        for (const [at, len, n] of CLARINET) if (Math.floor(at) === b) this.reed(n - 12.3, this.next + (at - b) * beat, len * beat * 0.7, 0.13, this.layers.accordeon, 2100, 'sawtooth');
        if (b % 3 === 0) for (const n of chord.slice(1)) this.reed(n - 12, this.next + beat * 1.5, 0.1, 0.09, this.layers.accordeon, 1700, 'sawtooth');
      }
      const loop = Math.floor(this.beat / 24);
      // La clarinette se tait une fois sur trois, pour laisser respirer.
      if (loop % 3 !== 2) for (const [at, len, n] of CLARINET) if (Math.floor(at) === b) this.reed(n, this.next + (at - b) * beat, len * beat, 0.11, this.layers.clarinette, 1400, 'square');
      // En grand, un orgue de Barbarie ; en petit, le même air sur un piano d'enfant, avec deux fausses notes ; à l'observatoire, une boîte à musique qui n'a jamais sa dernière note.
      for (const [at, len, n] of CLARINET) if (Math.floor(at) === b) {
        const t = this.next + (at - b) * beat;
        for (const [k, v] of [[0, 0.07], [12, 0.035], [-12, 0.04]] as const) this.reed(n + k, t, len * beat, v, this.layers.orgue, 2200, 'square');
        this.pluck(n + (at === 5 || at === 15 ? 13 : 12), t, 0.3, 0.35, this.layers.jouet, 'square');
        this.pluck(n + 12, t, 0.3, at === 21 ? 2.6 : 1.3, at === 21 ? this.layers.derniere : this.layers.boite, 'sine');
      }
      for (const [at, len, n] of ENVERS) if (Math.floor(at) === b) for (const [k, v] of [[-12, 0.09], [0, 0.05]] as const) this.reed(n + k, this.next + (at - b) * beat, len * beat, v, this.layers.envers, 1500, 'sawtooth');
      // Aux bains, le même air à l'endroit, au vibraphone : ici, quelqu'un dit vrai.
      for (const [at, , n] of CLARINET) if (Math.floor(at) === b) { const t = this.next + (at - b) * beat; this.pluck(n, t, 0.3, 1.6, this.layers.vibra, 'sine'); this.pluck(n + 24, t, 0.05, 0.5, this.layers.vibra, 'sine'); }
      for (const [at, len, n] of BASSOON) if (Math.floor(at) === b) this.reed(n, this.next + (at - b) * beat, len * beat, 0.16, this.layers.basson, 700, 'sawtooth');
      this.beat++;
      this.next += beat;
    }
  }

  private osc(type: OscillatorType, f: number, at: number, len: number, into: AudioNode, shape: (g: AudioParam) => void) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.value = 0; shape(g.gain);
    o.connect(g).connect(into);
    o.start(at); o.stop(at + len + 0.05);
    return o;
  }
  private pluck(n: number, at: number, vol: number, len: number, into: AudioNode, type: OscillatorType = 'triangle', cents = 0) {
    this.osc(type, hz(n + cents / 100), at, len, into, (g) => { g.setValueAtTime(0, at); g.linearRampToValueAtTime(vol, at + 0.006); g.exponentialRampToValueAtTime(0.0008, at + len); });
  }
  private reed(n: number, at: number, len: number, vol: number, into: AudioNode, cut: number, type: OscillatorType) {
    const f = this.ctx!.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = cut; f.connect(into);
    this.osc(type, hz(n), at, len, f, (g) => { g.setValueAtTime(0, at); g.linearRampToValueAtTime(vol, at + 0.04); g.setValueAtTime(vol, at + Math.max(0.05, len - 0.08)); g.linearRampToValueAtTime(0, at + len); });
  }
  private hit(at: number, f: number, vol: number, into: AudioNode) {
    const o = this.osc('sine', f, at, 0.25, into, (g) => { g.setValueAtTime(vol, at); g.exponentialRampToValueAtTime(0.001, at + 0.25); });
    o.frequency.setValueAtTime(f * 1.6, at); o.frequency.exponentialRampToValueAtTime(f * 0.6, at + 0.2);
  }
  private tap(at: number, vol: number, into: AudioNode, cut = 3200, len = 0.07, sweep = cut) {
    const c = this.ctx!;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(cut, at); f.frequency.exponentialRampToValueAtTime(sweep, at + len);
    const g = c.createGain(); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    s.connect(f).connect(g).connect(into);
    s.start(at, Math.random() * 0.5); s.stop(at + len + 0.02);
  }

  play(name: string) {
    const c = this.ctx;
    if (!c || !this.fxOn || c.state !== 'running') return;
    const t = c.currentTime + 0.01;
    const fx = this.fx;
    const beh = (base: number, len: number) => {
      const o = this.osc('sawtooth', base, t, len, fx, (g) => { for (let i = 0; i < len * 22; i++) g.linearRampToValueAtTime(i % 2 ? 0.08 : 0.26, t + i / 22); g.linearRampToValueAtTime(0, t + len); });
      o.frequency.linearRampToValueAtTime(base * 0.82, t + len);
    };
    /** Des mains, de plus en plus : une seule, puis mille. */
    const bravo = (n: number) => {
      const len = 0.7 + n * 0.32;
      for (let i = 0; i < [2, 8, 22, 44, 70][n - 1]!; i++) this.tap(t + Math.random() * len, 0.1 + n * 0.02, fx, 1300 + Math.random() * 1600, 0.05);
      if (n > 3) { this.tap(t, 0.22, fx, 1500, len + 0.4, 900); for (let i = 0; i < n; i++) this.reed(74 + i * 2, t + 0.2 + i * 0.07, 0.5, 0.02, fx, 1800, 'sawtooth'); }
    };
    /** Une salle qui rit, dans une boîte. À l'envers, chaque « ha » s'enfle au lieu de retomber. */
    const rires = (back: boolean) => {
      for (let v = 0; v < 6; v++) for (let i = 0; i < 6; i++) {
        const at = t + v * 0.06 + i * (0.15 + v * 0.008), f = (190 + v * 55) * (back ? 0.8 + i * 0.05 : 1.12 - i * 0.05);
        const o = this.osc('sawtooth', f, at, 0.11, fx, (g) => { g.setValueAtTime(back ? 0.001 : 0.07, at); g.linearRampToValueAtTime(back ? 0.07 : 0.001, at + 0.11); });
        o.frequency.linearRampToValueAtTime(f * (back ? 1.25 : 0.8), at + 0.11);
      }
      this.tap(t, 0.1, fx, 1700, 1.1);
    };
    const sounds: Record<string, () => void> = {
      bravo1: () => bravo(1), bravo2: () => bravo(2), bravo3: () => bravo(3), bravo4: () => bravo(4), bravo5: () => bravo(5),
      rires: () => rires(false), rires_envers: () => rires(true),
      siffle: () => { for (let i = 0; i < 3; i++) { const o = this.osc('sine', 900 - i * 90, t + i * 0.16, 0.5, fx, (g) => { g.setValueAtTime(0.09, t + i * 0.16); g.linearRampToValueAtTime(0, t + i * 0.16 + 0.5); }); o.frequency.linearRampToValueAtTime(420, t + i * 0.16 + 0.5); } },
      vert: () => { this.pluck(88, t, 0.4, 1.8, fx, 'sine'); this.pluck(95, t + 0.02, 0.14, 1.2, fx, 'sine'); },
      rouge: () => { for (const f of [98, 103]) this.osc('square', f, t, 0.5, fx, (g) => { g.setValueAtTime(0.13, t); g.setValueAtTime(0.13, t + 0.42); g.linearRampToValueAtTime(0, t + 0.5); }); },
      ruban: () => { for (let i = 0; i < 9; i++) this.tap(t + i * 0.055, 0.2, fx, 3600 + (i % 2) * 900, 0.03); this.tap(t + 0.56, 0.3, fx, 5200, 0.09); },
      serviette: () => { this.tap(t, 0.3, fx, 700, 0.16, 1800); this.hit(t + 0.17, 120, 0.25, fx); this.tap(t + 0.3, 0.2, fx, 900, 0.12, 1700); },
      placard: () => { const o = this.osc('sawtooth', 160, t, 0.4, fx, (g) => { for (let i = 0; i < 9; i++) g.linearRampToValueAtTime(i % 2 ? 0.02 : 0.1, t + i * 0.045); }); o.frequency.linearRampToValueAtTime(90, t + 0.4); this.hit(t + 0.42, 80, 0.9, fx); this.tap(t + 0.42, 0.3, fx, 900, 0.06); },
      pas: () => this.tap(t, 0.12, fx, 420, 0.06),
      clic: () => this.pluck(81, t, 0.1, 0.08, fx),
      la: () => { for (const [k, v, l] of [[1, 0.5, 2.6], [2.76, 0.16, 1.4], [5.4, 0.08, 0.7]] as const) this.osc('sine', 440 * k, t, l, fx, (g) => { g.setValueAtTime(v, t); g.exponentialRampToValueAtTime(0.0008, t + l); }); },
      harpe: () => [69, 73, 76, 81, 85, 88].forEach((n, i) => this.pluck(n, t + i * 0.09, 0.3, 1.1, fx)),
      ding: () => this.pluck(81, t, 0.4, 1.4, fx),
      ronfle: () => { for (let i = 0; i < 2; i++) { this.tap(t + i * 1.5, 0.4, fx, 160, 0.7, 320); this.tap(t + 0.8 + i * 1.5, 0.12, fx, 1800, 0.5, 900); } },
      faux: () => [69, 73, 76, 81].forEach((n, i) => this.pluck(n, t + i * 0.09, 0.28, 0.5, fx, 'triangle', [45, -60, 70, -38][i]!)),
      papier: () => { for (let i = 0; i < 5; i++) this.tap(t + i * 0.07, 0.25, fx, 2600 + i * 500, 0.06); },
      plouf: () => { this.tap(t, 0.6, fx, 1500, 0.45, 260); for (let i = 0; i < 4; i++) this.pluck(60 + i * 5, t + 0.25 + i * 0.09, 0.16, 0.12, fx, 'sine'); },
      beh: () => beh(330, 0.75),
      saut: () => { const o = this.osc('sine', 700, t, 0.4, fx, (g) => { g.setValueAtTime(0.2, t); g.linearRampToValueAtTime(0, t + 0.4); }); o.frequency.exponentialRampToValueAtTime(160, t + 0.4); this.hit(t + 0.4, 80, 0.6, fx); beh(360, 0.4); },
      tampon: () => { this.hit(t, 110, 0.9, fx); this.tap(t, 0.3, fx, 900, 0.08); },
      cloche: () => { for (const [k, v, l] of [[0.5, 0.3, 4.5], [1, 0.4, 3.8], [1.19, 0.16, 3], [2, 0.14, 2.2], [2.66, 0.08, 1.4]] as const) this.osc('sine', 220 * k, t, l, fx, (g) => { g.setValueAtTime(v, t); g.exponentialRampToValueAtTime(0.0008, t + l); }); this.hit(t, 180, 0.4, fx); },
      dong: () => { for (const [k, v, l] of [[1, 0.45, 1.6], [2.4, 0.14, 0.9]] as const) this.osc('sine', 196 * k, t, l, fx, (g) => { g.setValueAtTime(v, t); g.exponentialRampToValueAtTime(0.0008, t + l); }); this.tap(t, 0.3, fx, 700, 0.08); },
      coupe: () => { for (let i = 0; i < 5; i++) this.tap(t + i * 0.085, 0.22, fx, i % 2 ? 2600 : 3800, 0.07); },
      pneumatique: () => { this.tap(t, 0.5, fx, 300, 0.7, 2600); this.hit(t + 0.72, 260, 0.7, fx); },
      tictac: () => { for (let i = 0; i < 6; i++) this.pluck(i % 2 ? 91 : 96, t + i * 0.22, 0.16, 0.04, fx, 'square'); },
      porte: () => { const o = this.osc('sawtooth', 70, t, 1.1, fx, (g) => { for (let i = 0; i < 24; i++) g.linearRampToValueAtTime(i % 2 ? 0.02 : 0.13, t + i * 0.045); g.linearRampToValueAtTime(0, t + 1.1); }); o.frequency.linearRampToValueAtTime(130, t + 1); this.hit(t + 1.1, 70, 0.8, fx); },
      sifflet: () => { for (let i = 0; i < 2; i++) this.osc('square', 2100, t + i * 0.2, i ? 0.34 : 0.12, fx, (g) => { const at = t + i * 0.2; const len = i ? 0.34 : 0.12; for (let k = 0; k < len * 40; k++) g.linearRampToValueAtTime(k % 2 ? 0.05 : 0.14, at + k / 40); g.linearRampToValueAtTime(0, at + len); }); },
      corne: () => { for (const f of [92, 138]) this.osc('sawtooth', f, t, 1.3, fx, (g) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.16, t + 0.12); g.setValueAtTime(0.16, t + 1); g.linearRampToValueAtTime(0, t + 1.3); }); },
      soupir: () => this.tap(t, 0.3, fx, 1500, 0.9, 380),
      bulles: () => { for (let i = 0; i < 6; i++) this.pluck(74 + ((i * 5) % 9), t + i * 0.08, 0.12, 0.05, fx, 'square'); },
      mer: () => { this.tap(t, 0.9, fx, 240, 2.4, 1300); this.tap(t + 1.1, 0.5, fx, 1900, 1.8, 300); },
      craie: () => { for (let i = 0; i < 6; i++) this.tap(t + i * 0.09 + (i % 2) * 0.02, 0.2, fx, 4200 + (i * 700) % 1500, 0.05); },
      hoquet: () => { const o = this.osc('sine', 330, t, 0.13, fx, (g) => { g.setValueAtTime(0.3, t); g.linearRampToValueAtTime(0, t + 0.13); }); o.frequency.exponentialRampToValueAtTime(760, t + 0.12); },
      pouf: () => { this.hit(t, 95, 0.35, fx); this.tap(t, 0.25, fx, 500, 0.18, 220); },
      cymbales: () => { this.tap(t, 0.7, fx, 7000, 1.3, 4200); this.tap(t, 0.4, fx, 3300, 0.5); },
      girouette: () => { for (let i = 0; i < 3; i++) { const at = t + i * 0.28; const o = this.osc('sawtooth', 620, at, 0.2, fx, (g) => { g.setValueAtTime(0.08, at); g.linearRampToValueAtTime(0, at + 0.2); }); o.frequency.linearRampToValueAtTime(i % 2 ? 480 : 840, at + 0.2); } },
      bouilloire: () => { const o = this.osc('sine', 1300, t, 1.1, fx, (g) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.16, t + 0.5); g.linearRampToValueAtTime(0, t + 1.1); }); o.frequency.linearRampToValueAtTime(2300, t + 0.7); this.tap(t, 0.2, fx, 5000, 1); },
      genoux: () => { for (let i = 0; i < 3; i++) this.tap(t + i * 0.12, 0.4, fx, 1100 + i * 500, 0.03); },
      cri: () => { for (const k of [1, 1.5, 2]) { const o = this.osc('sawtooth', 340 * k, t, 0.5, fx, (g) => { g.setValueAtTime(0.13 / k, t); g.linearRampToValueAtTime(0, t + 0.5); }); o.frequency.linearRampToValueAtTime(280 * k, t + 0.5); } },
      echo: () => { for (let i = 0; i < 4; i++) this.pluck(83, t + i * 0.2, 0.26 / (i + 1), 0.3, fx, 'sine'); },
      verre: () => { this.pluck(98, t, 0.25, 0.7, fx, 'sine'); this.pluck(105, t + 0.03, 0.12, 0.5, fx, 'sine'); },
      poinconneuse: () => { this.tap(t, 0.5, fx, 2400, 0.04); this.hit(t + 0.06, 200, 0.5, fx); this.tap(t + 0.13, 0.2, fx, 5200, 0.05); },
      fermoirs: () => { for (const at of [0, 0.03]) { this.tap(t + at, 0.5, fx, 3000, 0.05); this.pluck(93, t + at + 0.04, 0.2, 0.4, fx, 'sine'); } },
      roulettes: () => { for (let i = 0; i < 12; i++) this.tap(t + i * 0.055, 0.14, fx, 700 + (i % 3) * 260, 0.05); },
      goutte: () => { const o = this.osc('sine', 900, t, 0.12, fx, (g) => { g.setValueAtTime(0.28, t); g.linearRampToValueAtTime(0, t + 0.12); }); o.frequency.exponentialRampToValueAtTime(420, t + 0.11); },
      rail: () => { for (const [k, v, l] of [[1, 0.35, 0.9], [2.32, 0.2, 0.6], [4.25, 0.1, 0.4]] as const) this.osc('sine', 330 * k, t, l, fx, (g) => { g.setValueAtTime(v, t); g.exponentialRampToValueAtTime(0.0008, t + l); }); this.hit(t, 100, 0.6, fx); },
      frein: () => { for (const f of [1750, 2350]) { const o = this.osc('sawtooth', f, t, 1.5, fx, (g) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.05, t + 0.15); g.linearRampToValueAtTime(0, t + 1.5); }); o.frequency.linearRampToValueAtTime(f * 0.82, t + 1.5); } this.tap(t, 0.4, fx, 900, 1.4, 300); },
      ficelle: () => { this.tap(t, 0.3, fx, 900, 0.5, 3800); this.hit(t + 0.5, 140, 0.4, fx); },
      lorgnette: () => { for (const [k, at] of [[1, 0], [1.25, 0.1], [1.5, 0.2]] as const) { const o = this.osc('sine', 420 * k, t + at, 0.3, fx, (g) => { g.setValueAtTime(0.18, t + at); g.linearRampToValueAtTime(0, t + at + 0.3); }); o.frequency.exponentialRampToValueAtTime(900 * k, t + at + 0.28); } },
      cligne: () => { this.hit(t, 60, 0.9, fx); this.tap(t, 0.4, fx, 300, 0.35, 1200); this.hit(t + 0.4, 52, 0.7, fx); },
      miette: () => { this.hit(t, 45, 1, fx); this.tap(t + 0.04, 0.7, fx, 260, 0.8, 90); for (let i = 0; i < 5; i++) this.tap(t + 0.5 + i * 0.09, 0.15, fx, 1200, 0.05); },
      sabot: () => { for (let i = 0; i < 3; i++) this.tap(t + i * 0.16, 0.2, fx, 700, 0.13, 1500); this.pluck(88, t + 0.55, 0.2, 0.3, fx, 'sine'); this.tap(t + 0.7, 0.4, fx, 3200, 1.2, 1800); },
      interrupteur: () => { this.tap(t, 0.5, fx, 2600, 0.03); this.osc('sine', 120, t + 0.05, 1, fx, (g) => { g.setValueAtTime(0, t + 0.05); g.linearRampToValueAtTime(0.2, t + 0.3); g.linearRampToValueAtTime(0, t + 1); }); },
      choeur: () => { for (let i = 0; i < 24; i++) this.reed(60 + [0, 4, 7, 12][i % 4]!, t + (i % 7) * 0.03, 1.1, 0.02, fx, 900 + i * 40, 'sawtooth'); this.tap(t, 0.12, fx, 2400, 1.2); },
      plume: () => { for (let i = 0; i < 7; i++) this.tap(t + i * 0.14, 0.22, fx, 1500 + (i % 2) * 900, 0.13, 2600 - (i % 2) * 900); },
      toctoc: () => { for (let i = 0; i < 3; i++) this.hit(t + i * 0.3, 190, 0.6, fx); },
      cabine: () => { const o = this.osc('sine', 220, t, 0.7, fx, (g) => { g.setValueAtTime(0, t); g.linearRampToValueAtTime(0.22, t + 0.55); g.linearRampToValueAtTime(0, t + 0.7); }); o.frequency.exponentialRampToValueAtTime(1900, t + 0.62); for (const [i, n] of [81, 85, 88].entries()) this.pluck(n, t + 0.7 + i * 0.13, 0.3, 0.8, fx, 'sine', i * 14); this.tap(t + 0.68, 0.4, fx, 5000, 0.2, 1200); },
      tube_part: () => { this.hit(t, 200, 0.5, fx); this.tap(t + 0.05, 0.55, fx, 320, 0.55, 3000); },
      tube_arrive: () => { this.tap(t, 0.45, fx, 2800, 0.45, 340); this.hit(t + 0.45, 150, 0.8, fx); this.pluck(76, t + 0.5, 0.2, 0.4, fx); },
      bocal: () => { this.hit(t, 420, 0.5, fx); for (let i = 0; i < 9; i++) this.pluck(i % 2 ? 88 : 93, t + 0.15 + i * 0.13, 0.13, 0.05, fx, 'square'); this.tap(t + 0.1, 0.15, fx, 3000, 1.2, 900); },
      porte_serre: () => { const o = this.osc('sawtooth', 130, t, 0.8, fx, (g) => { for (let i = 0; i < 18; i++) g.linearRampToValueAtTime(i % 2 ? 0.02 : 0.1, t + i * 0.045); }); o.frequency.linearRampToValueAtTime(210, t + 0.8); this.hit(t + 0.8, 90, 0.7, fx); const h = this.osc('sine', 520, t + 0.85, 0.25, fx, (g) => { g.setValueAtTime(0.16, t + 0.85); g.linearRampToValueAtTime(0, t + 1.1); }); h.frequency.linearRampToValueAtTime(760, t + 1.1); },
      patins: () => { for (let i = 0; i < 4; i++) this.tap(t + i * 0.17, 0.22, fx, 1300 + (i % 2) * 500, 0.16, 2600); },
      hesite: () => { for (const [i, at] of [0, 0.35, 0.42, 1.0].entries()) this.pluck(i % 2 ? 91 : 95, t + at, 0.18, 0.04, fx, 'square'); this.pluck(84, t + 1.15, 0.1, 0.05, fx, 'square'); },
      tableau: () => { for (let i = 0; i < 7; i++) this.tap(t + i * 0.05, 0.24, fx, 1500 + (i % 3) * 400, 0.03); this.pluck(76, t + 0.42, 0.3, 0.9, fx, 'sine'); this.pluck(72, t + 0.62, 0.3, 1.1, fx, 'sine'); },
      eteint: () => { for (let i = 0; i < 5; i++) this.tap(t + i * 0.09, 0.2 - i * 0.03, fx, 1200 - i * 150, 0.05); const o = this.osc('sine', 300, t + 0.4, 0.8, fx, (g) => { g.setValueAtTime(0.1, t + 0.4); g.linearRampToValueAtTime(0, t + 1.2); }); o.frequency.linearRampToValueAtTime(70, t + 1.2); },
      tiroir: () => { this.tap(t, 0.25, fx, 500, 0.28, 1300); this.hit(t + 0.3, 150, 0.45, fx); this.tap(t + 0.3, 0.2, fx, 1800, 0.04); },
      rideau: () => { for (let i = 0; i < 14; i++) this.tap(t + i * 0.045, 0.2, fx, 1100 + (i % 2) * 500, 0.035); this.hit(t + 0.66, 95, 0.9, fx); },
      composteur: () => { this.pluck(96, t, 0.12, 0.06, fx, 'square'); this.tap(t + 0.12, 0.16, fx, 4200, 0.03); this.pluck(91, t + 0.2, 0.14, 0.3, fx, 'sine'); },
      ampoule: () => { for (const at of [0, 0.09, 0.22, 0.27, 0.45]) this.tap(t + at, 0.12, fx, 5200, 0.03); this.osc('sawtooth', 98, t, 0.8, fx, (g) => { g.setValueAtTime(0.02, t); g.linearRampToValueAtTime(0.05, t + 0.3); g.linearRampToValueAtTime(0, t + 0.8); }); },
      casse: () => { for (let i = 0; i < 9; i++) this.pluck(88 + ((i * 7) % 13), t + i * 0.035, 0.22, 0.35, fx, 'triangle'); this.tap(t, 0.5, fx, 3600, 0.2, 1500); },
      caillou: () => { this.tap(t, 0.4, fx, 3400, 0.03); this.tap(t + 0.1, 0.25, fx, 2800, 0.03); const o = this.osc('triangle', 620, t + 0.25, 0.3, fx, (g) => { g.setValueAtTime(0.2, t + 0.25); g.linearRampToValueAtTime(0, t + 0.55); }); o.frequency.linearRampToValueAtTime(380, t + 0.55); },
      item: () => [76, 81].forEach((n, i) => this.pluck(n, t + i * 0.08, 0.22, 0.4, fx)),
      note: () => this.tap(t, 0.16, fx, 5200, 0.16, 3000),
      lie: () => { const o = this.osc('triangle', 300, t, 0.5, fx, (g) => { g.setValueAtTime(0.25, t); g.linearRampToValueAtTime(0, t + 0.5); }); o.frequency.linearRampToValueAtTime(170, t + 0.5); },
      truth: () => [69, 73, 76, 81].forEach((n, i) => this.pluck(n, t + i * 0.07, 0.24, 1.2, fx, 'sine')),
    };
    sounds[name]?.();
  }
}
