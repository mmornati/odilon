/** Contours à l'encre pour l'interface : même trait irrégulier et même ombre que les dessins, à n'importe quelle taille. */

/** Hasard répétable : le même objet garde le même trait d'une image à l'autre. */
export function dice(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const seedOf = (text: string) => [...text].reduce((n, c) => (n * 31 + c.codePointAt(0)!) >>> 0, 7);

export type Shape = 'bulle' | 'papier' | 'etiquette' | 'cuir';
export interface InkOptions { shape: Shape; seed: number; line?: number; tail?: { x: number; tip: [number, number] } | null; /** Queue vers le haut. */ up?: boolean; }

const n = (v: number) => v.toFixed(1);

/** Un rectangle dessiné à main levée, rentré de chaque côté (haut, droite, bas, gauche). */
function box(w: number, h: number, inset: [number, number, number, number], radius: number, rnd: () => number, tail?: InkOptions['tail']): string {
  const [t, r, b, l] = inset;
  const [x0, y0, x1, y1] = [l, t, w - r, h - b];
  const c = () => Math.min(radius, (y1 - y0) / 2.05, (x1 - x0) / 2.05) * (0.72 + rnd() * 0.42);
  const bow = () => (rnd() - 0.5) * Math.min(5, h * 0.05);
  const [a, d, e, f] = [c(), c(), c(), c()];
  const side = (xa: number, ya: number, xb: number, yb: number) => {
    const flat = Math.abs(xa - xb) > Math.abs(ya - yb);
    const mid = flat ? [xa + (xb - xa) * (0.4 + rnd() * 0.2), ya + bow() * 0.5] : [xa + bow() * 0.5, ya + (yb - ya) * (0.4 + rnd() * 0.2)];
    const q = (px: number, py: number, qx: number, qy: number) => `Q${n((px + qx) / 2 + (flat ? 0 : bow()))} ${n((py + qy) / 2 + (flat ? bow() : 0))} ${n(qx)} ${n(qy)}`;
    return q(xa, ya, mid[0]!, mid[1]!) + q(mid[0]!, mid[1]!, xb, yb);
  };
  let bottom = side(x1 - e, y1, x0 + f, y1);
  if (tail) {
    const half = Math.min(15, w * 0.06);
    const at = Math.max(x0 + f + half, Math.min(x1 - e - half, tail.x));
    const [tx, ty] = tail.tip;
    bottom = `Q${n((x1 - e + at + half) / 2)} ${n(y1 + bow())} ${n(at + half)} ${n(y1)}Q${n(at + half * 0.5)} ${n(y1 + (ty - y1) * 0.55)} ${n(tx)} ${n(ty)}Q${n(at - half * 0.7)} ${n(y1 + (ty - y1) * 0.4)} ${n(at - half)} ${n(y1)}Q${n((x0 + f + at - half) / 2)} ${n(y1 + bow())} ${n(x0 + f)} ${n(y1)}`;
  }
  return `M${n(x0 + a)} ${n(y0)}${side(x0 + a, y0, x1 - d, y0)}Q${n(x1)} ${n(y0)} ${n(x1)} ${n(y0 + d)}${side(x1, y0 + d, x1, y1 - e)}Q${n(x1)} ${n(y1)} ${n(x1 - e)} ${n(y1)}${bottom}Q${n(x0)} ${n(y1)} ${n(x0)} ${n(y1 - f)}${side(x0, y1 - f, x0, y0 + a)}Q${n(x0)} ${n(y0)} ${n(x0 + a)} ${n(y0)}Z`;
}

/** Une étiquette de bagage : pointe coupée et œillet à gauche. */
function tag(w: number, h: number, i: number, cut: number, rnd: () => number): string {
  const j = () => (rnd() - 0.5) * 2.4;
  const k = Math.min(cut, h * 0.36);
  return `M${n(k + i * 0.6)} ${n(i + j())}L${n(w - i + j())} ${n(i + j())}L${n(w - i + j())} ${n(h - i + j())}L${n(k + i * 0.6)} ${n(h - i + j())}L${n(i)} ${n(h - k - i * 0.4)}L${n(i)} ${n(k + i * 0.4)}Z`;
}

const NS = 'http://www.w3.org/2000/svg';
const node = (name: string, attrs: Record<string, string>) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

export function drawInk(host: HTMLElement, o: InkOptions) {
  const w = host.offsetWidth;
  const h = host.offsetHeight;
  if (!w || !h) return;
  const rnd = dice(o.seed);
  const t = o.line ?? 3.2;
  const p: [string, string][] = [];
  if (o.shape === 'etiquette') {
    const cut = 16;
    p.push(['od-ink-o', tag(w, h, 0, cut, rnd)], ['od-ink-s', tag(w, h, t * 0.8, cut, rnd)], ['od-ink-f', tag(w, h - 3, t * 0.8, cut, rnd)]);
  } else {
    const r = o.shape === 'bulle' ? 30 : o.shape === 'cuir' ? 18 : 13;
    const inner = o.tail && { x: o.tail.x, tip: [o.tail.tip[0], o.tail.tip[1] - t * 2.6] as [number, number] };
    const lit = o.tail && { x: o.tail.x - 1.5, tip: [o.tail.tip[0] - 1, o.tail.tip[1] - t * 3.6] as [number, number] };
    p.push(
      ['od-ink-o', box(w, h, [0, 0, 0, 0], r, rnd, o.tail)],
      ['od-ink-s', box(w, h, [t * 0.8, t * 1.15, t * 1.35, t * 0.8], r - t, rnd, inner)],
      ['od-ink-f', box(w, h, [t * 0.8, t * 2.3, t * 2.7, t * 0.8], r - t, rnd, lit)],
    );
  }
  const svg = node('svg', { class: `od-ink${o.up ? ' od-up' : ''}`, width: String(w), height: String(h), viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' });
  for (const [cls, d] of p) svg.append(node('path', { class: cls, d }));
  if (o.shape === 'cuir') svg.append(node('path', { class: 'od-ink-stitch', d: box(w, h, [8, 10, 11, 8], 12, rnd) }));
  if (o.shape === 'etiquette') svg.append(node('path', { class: 'od-ink-string', d: `M11 ${n(h / 2)}q-9 -14 -2 -24` }), node('circle', { class: 'od-ink-hole', cx: '12', cy: n(h / 2), r: '4' }));
  host.querySelector(':scope > .od-ink')?.remove();
  host.prepend(svg);
}

const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver((all) => { for (const e of all) { const o = inked.get(e.target as HTMLElement); if (o) drawInk(e.target as HTMLElement, o); } });
const inked = new WeakMap<HTMLElement, InkOptions>();
/** Donne à un élément un fond encré qui suit sa taille. */
export function inkify<T extends HTMLElement>(host: T, o: InkOptions): T {
  host.classList.add('od-inked');
  inked.set(host, o);
  sizes?.observe(host);
  return host;
}

/** Un mot peint lettre par lettre, un peu de travers. Le texte complet reste lisible par un lecteur d'écran. */
export function lettering<T extends HTMLElement>(host: T, text: string, wobble = 1): T {
  const rnd = dice(seedOf(text));
  host.setAttribute('aria-label', text);
  if (!host.hasAttribute('role') && !/^H\d$/.test(host.tagName)) host.setAttribute('role', 'img');
  host.replaceChildren(...text.split(' ').flatMap((word, i) => {
    const s = document.createElement('span');
    s.className = 'od-word';
    s.setAttribute('aria-hidden', 'true');
    for (const c of splitLetters(word)) {
      const l = document.createElement('i');
      l.textContent = c;
      l.style.transform = `translateY(${((rnd() - 0.5) * 0.11 * wobble).toFixed(3)}em) rotate(${((rnd() - 0.5) * 9 * wobble).toFixed(1)}deg)`;
      s.append(l);
    }
    return i ? [' ', s] : [s];
  }));
  return host;
}

/** Lettres visibles d'un mot. Les écritures liées (arabe, devanagari…) restent d'un seul tenant. */
export function splitLetters(text: string): string[] {
  if (/[\u0590-\u08ff\u0900-\u0dff\ufb1d-\ufeff]/.test(text)) return [text];
  return typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment) : [...text];
}
