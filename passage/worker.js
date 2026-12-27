// L'ancienne adresse du jeu, chez Cloudflare : une page qui emporte les parties gardées par le navigateur vers la nouvelle, au même endroit.
// Le jeu les range avec apps/web/src/passage.ts.
export const NEW = 'https://odilon.insertnocoin.eu';

// Écrit dans la page. Compressé quand le navigateur sait le faire.
export const script = `(async()=>{const to=${JSON.stringify(NEW)}+location.pathname+location.search;let hash='';try{const all={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('odilon.'))all[k]=localStorage.getItem(k)}if(Object.keys(all).length){let b=new TextEncoder().encode(JSON.stringify(all)),kind='j';if(globalThis.CompressionStream){b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());kind='z'}let s='';for(const c of b)s+=String.fromCharCode(c);hash='#passage='+kind+'.'+btoa(s).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=/g,'')}}catch{}location.replace(to+hash)})()`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const sha = async (s) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))));

export async function answer(url) {
  const { pathname, search } = new URL(url), to = NEW + pathname + search;
  if (/\.\w+$/.test(pathname) && !pathname.endsWith('.html')) return Response.redirect(to, 301); // images, scripts : rien à emporter
  return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Le Bureau des Objets Perdus</title><link rel="canonical" href="${esc(to)}"><noscript><meta http-equiv="refresh" content="0;url=${esc(to)}"></noscript></head><body><p><a href="${esc(to)}">Le Bureau des Objets Perdus a changé d’adresse. / The Lost Property Office has moved.</a></p><script>${script}</script></body></html>`, {
    headers: {
      'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-content-type-options': 'nosniff',
      'content-security-policy': `default-src 'none'; script-src 'sha256-${await sha(script)}'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`,
    },
  });
}
export default { fetch: (request) => answer(request.url) };
