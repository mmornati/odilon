import { runInNewContext } from 'node:vm';
import { expect, test } from 'vitest';
import { OLD, receive } from '../src/passage.ts';
// @ts-expect-error : le relais de l'ancienne adresse est en JavaScript simple.
import { answer, NEW, script } from '../../../passage/worker.js';

const shelf = (data: Record<string, string>) => {
  const m = new Map(Object.entries(data));
  return { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), all: () => Object.fromEntries(m) };
};
const leave = (data: Record<string, string>, more: Record<string, unknown> = { CompressionStream }) => new Promise<URL>((ok) => {
  runInNewContext(script, { localStorage: shelf(data), location: { pathname: '/', search: '?episode=ep03', replace: (u: string) => ok(new URL(u)) }, TextEncoder, Uint8Array, Response, Blob, btoa, ...more });
});
const played = { 'odilon.save.ep03': JSON.stringify({ state: { act: 'acte2' }, spot: [1, 2], note: 'été' }), 'odilon.episode': 'ep03' };

test('la partie suit le joueur, compressée ou non', async () => {
  for (const more of [undefined, {}]) {
    const to = await leave({ ...played, _oo_s_v2: 'mesure' }, more), here = shelf({});
    expect(to.origin + to.pathname + to.search).toBe(`${NEW}/?episode=ep03`);
    expect(await receive(to.hash, OLD, here)).toBe(2);
    expect(here.all()).toEqual(played);
  }
});
test('sans partie, une simple redirection', async () => expect((await leave({})).href).toBe(`${NEW}/?episode=ep03`));
test('rien ne remplace une partie commencée ici', async () => {
  const here = shelf({ 'odilon.save.ep03': 'ici' });
  await receive((await leave(played)).hash, OLD, here);
  expect(here.all()).toEqual({ 'odilon.save.ep03': 'ici', 'odilon.episode': 'ep03' });
});
test('un lien fabriqué ailleurs ne dépose rien', async () => {
  const { hash } = await leave(played);
  for (const from of ['', 'https://ailleurs.example/', 'https://odilon.mornati.net.example/']) expect(await receive(hash, from, shelf({}))).toBe(0);
  await expect(receive('#passage=n-importe', OLD, shelf({}))).rejects.toThrow();
});
test('le relais : page pour les visites, redirection pour les fichiers', async () => {
  const page: Response = await answer(`${OLD}?episode=ep01"><b>`);
  expect(page.status).toBe(200); expect(await page.text()).not.toContain('<b>');
  const file: Response = await answer(`${OLD}partage.jpg`);
  expect([file.status, file.headers.get('location')]).toEqual([301, `${NEW}/partage.jpg`]);
});
