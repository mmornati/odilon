import type { LabelSpec } from './core.ts';
import { dice, seedOf, splitLetters } from './ink.ts';

const FONT = { peint: "'Galindo', 'Shantell Sans Variable', sans-serif", main: "'Shantell Sans Variable', sans-serif" };
export const labelFont = (l: LabelSpec, size: number) => `${l.hand ? 600 : 400} ${size}px ${FONT[l.hand ? 'main' : 'peint']}`;
/** Finesse du dessin : pixels par unité de scène. */
export const FINE = 1.5;

/**
 * Peint un texte de panneau sur une petite image, comme s'il faisait partie du décor :
 * il se réduit pour tenir sur sa planche, en suit la courbe, et la peinture est usée.
 */
export function paintLabel(text: string, l: LabelSpec): HTMLCanvasElement {
  const lines = text.split('\n');
  const rnd = dice(seedOf(text) + Math.round(l.size));
  const font = (size: number) => labelFont(l, size);
  const c = document.createElement('canvas');
  let g = c.getContext('2d')!;
  let size = l.size;
  g.font = font(size);
  const wide = (s: string) => g.measureText(s).width;
  const widest = Math.max(...lines.map(wide));
  if (l.width && widest > l.width) { size *= l.width / widest; g.font = font(size); }
  const arc = l.arc ?? 0;
  const lead = size * 1.3;
  const w = Math.max(...lines.map(wide)) + size * 1.2;
  const h = lead * lines.length + size * 0.8 + Math.abs(arc) * 2;
  c.width = Math.ceil(w * FINE);
  c.height = Math.ceil(h * FINE);
  g = c.getContext('2d')!;
  g.scale(FINE, FINE);
  g.font = font(size);
  g.textBaseline = 'middle';
  const wobble = l.hand ? 0.5 : 1;
  const pass = (color: string, dx: number, dy: number, seed: number) => {
    const r = dice(seed);
    g.fillStyle = color;
    lines.forEach((line, row) => {
      const full = wide(line);
      const y0 = h / 2 + (row - (lines.length - 1) / 2) * lead;
      let done = '';
      for (const ch of splitLetters(line)) {
        const x = wide(done);
        const cw = wide(done + ch) - x;
        done += ch;
        // k va de -1 à 1 le long de la planche ; arc est la hauteur de la bosse au milieu.
        const k = full ? ((x + cw / 2) / full) * 2 - 1 : 0;
        g.save();
        g.translate(w / 2 - full / 2 + x + cw / 2 + dx, y0 + arc * (k * k - 0.5) + (r() - 0.5) * size * 0.07 * wobble + dy);
        g.rotate(Math.atan2(4 * arc * k, full || 1) + (r() - 0.5) * 0.1 * wobble);
        const s = 1 + (r() - 0.5) * 0.08 * wobble;
        g.scale(s, s);
        g.fillText(ch, -cw / 2, 0);
        g.restore();
      }
    });
  };
  const seed = seedOf(text);
  // Un liseré clair en dessous : l'épaisseur de la peinture dans la lumière du décor.
  if (!l.hand) pass('rgba(255,248,222,.75)', size * 0.035, size * 0.05, seed);
  pass(l.color ?? '#2a2130', 0, 0, seed);
  const wear = l.wear ?? 0;
  if (wear) {
    g.globalCompositeOperation = 'destination-out';
    g.lineCap = 'round';
    for (let i = 0; i < wear * w * h * 0.012; i++) {
      const [x, y, a, len] = [rnd() * w, rnd() * h, (rnd() - 0.5) * 0.5, size * (0.04 + rnd() * rnd() * 0.5)];
      g.globalAlpha = 0.45 + rnd() * 0.55;
      g.lineWidth = size * (0.012 + rnd() * 0.035);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (Math.cos(a) * len) / 2, y + (rnd() - 0.5) * size * 0.05, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
  }
  return c;
}
