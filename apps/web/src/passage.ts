/**
 * Arrivée d'un joueur depuis l'ancienne adresse. Les parties sont gardées par le navigateur, donc liées à une adresse :
 * la page de l'ancienne (passage/worker.js) les met dans le fragment (#passage=), que le navigateur n'envoie jamais à un serveur.
 */
export const OLD = 'https://odilon.mornati.net/';
const KEYS = /^odilon\.((save|act)\.ep\d{2}|episode|prefs|mesure)$/;

export async function unpack(text: string): Promise<Record<string, string>> {
  const [, kind, data] = /^([zj])\.([\w-]+)$/.exec(text) ?? [];
  if (!data) throw new Error('fragment illisible');
  const bytes = Uint8Array.from(atob(data.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const plain = kind === 'z' ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
  const all: unknown = JSON.parse(plain);
  if (!all || typeof all !== 'object') throw new Error('contenu inattendu');
  return Object.fromEntries(Object.entries(all).filter((e): e is [string, string] => KEYS.test(e[0]) && typeof e[1] === 'string'));
}

/** Range ce qui arrive, sans jamais remplacer une partie commencée ici. Un lien fabriqué ailleurs ne peut rien déposer. */
export async function receive(hash: string, referrer: string, store: Pick<Storage, 'getItem' | 'setItem'>): Promise<number> {
  if (!hash.startsWith('#passage=') || !referrer.startsWith(OLD)) return 0;
  let kept = 0;
  for (const [key, value] of Object.entries(await unpack(hash.slice(9)))) if (store.getItem(key) === null) { store.setItem(key, value); kept++; }
  return kept;
}

if (typeof location !== 'undefined' && location.hash.startsWith('#passage=')) {
  const { hash } = location;
  // L'adresse redevient propre avant que la mesure des visites ne démarre.
  history.replaceState(null, '', location.pathname + location.search);
  try { await receive(hash, document.referrer, localStorage); } catch { /* Passage illisible, ou stockage refusé : on joue sans. */ }
}
