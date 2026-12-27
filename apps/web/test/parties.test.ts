import { describe, expect, it } from 'vitest';
import { aRejouer } from '../parties.ts';

const tous = ['ep01', 'ep02', 'ep03'];

describe('les épisodes à rejouer', () => {
  it.each<[string, string[], string[]]>([
    ['rien si rien ne change', [], []],
    ['rien pour la documentation, les licences et les sources des dessins', ['README.md', 'README.fr.md', 'LICENSE', 'LICENSE-CONTENT.md', 'docs/titre.webp', 'art/ep02/cast.js'], []],
    ['le seul épisode touché', ['README.md', 'episodes/ep02/src/acte1.ts', 'episodes/ep02/locales/fr.json'], ['ep02']],
    ['chaque épisode touché, dans l’ordre', ['episodes/ep03/src/acte1.ts', 'episodes/ep01/assets/a.webp'], ['ep01', 'ep03']],
    ['tout pour le moteur', ['episodes/ep02/src/acte1.ts', 'packages/engine/src/core.ts'], tous],
    ['tout pour le site', ['apps/web/src/main.ts'], tous],
    ['tout pour les dépendances', ['package-lock.json'], tous],
    ['tout pour le workflow', ['.github/workflows/site.yml'], tous],
    ['tout pour un épisode retiré', ['episodes/ep09/src/index.ts'], tous],
    ['tout pour un fichier inconnu', ['nouveau/fichier.txt'], tous],
  ])('%s', (_, fichiers, attendu) => expect(aRejouer(fichiers, tous)).toEqual(attendu));
});
