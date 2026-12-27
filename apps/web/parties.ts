// Choisit les épisodes à rejouer dans le workflow, d'après les fichiers modifiés depuis le dernier passage réussi sur main.
// Usage : node apps/web/parties.ts <commit de base>. Sans commit de base, ou s'il est inconnu ici, tous les épisodes sont rejoués.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Ce qui ne change rien au jeu construit : la documentation, les licences, et les sources des dessins (le jeu ne lit que leur résultat, dans episodes). */
const sansEffet = [/^[^/]+\.md$/, /^LICENSE$/, /^docs\//, /^art\//];

/** Tout fichier qui n'est ni sans effet ni propre à un épisode (moteur, site, dépendances, workflow) fait rejouer tous les épisodes. */
export function aRejouer(fichiers: string[], episodes: string[]): string[] {
  const touches = new Set<string>();
  for (const f of fichiers) {
    if (sansEffet.some((r) => r.test(f))) continue;
    const episode = /^episodes\/([^/]+)\//.exec(f)?.[1];
    if (!episode || !episodes.includes(episode)) return episodes;
    touches.add(episode);
  }
  return episodes.filter((e) => touches.has(e));
}

function modifies(base: string): string[] | null {
  try {
    // Sans détection des renommages : un fichier déplacé compte à son ancienne et à sa nouvelle place.
    return execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', base, 'HEAD', '--'], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
  } catch { return null; }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const episodes = readdirSync(new URL('../../episodes/', import.meta.url)).filter((d) => /^ep\d+$/.test(d)).sort();
  const base = process.argv[2];
  const fichiers = base ? modifies(base) : null;
  const choix = fichiers ? aRejouer(fichiers, episodes) : episodes;
  const texte = `Épisodes à rejouer : ${choix.join(', ') || 'aucun'} (${fichiers ? `${fichiers.length} fichiers modifiés depuis ${base}` : 'passage complet'}).`;
  console.log(texte);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `episodes=${JSON.stringify(choix)}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${texte}\n`);
}
