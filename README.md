# Le Bureau des Objets Perdus

*[English version](README.en.md)*

[![Site](https://github.com/mmornati/odilon/actions/workflows/site.yml/badge.svg)](https://github.com/mmornati/odilon/actions/workflows/site.yml)

[![Écran titre : Odilon devant la porte de Sursis-le-Haut](docs/titre-fr.jpg)](https://odilon.mornati.net/)

**[▶ Jouer](https://odilon.mornati.net/)** : gratuit, dans le navigateur, sans rien installer. En français et en anglais.

- **[Épisode 1, « Le Mardi sans fin »](https://odilon.mornati.net/?episode=ep01)** : un village où il est mardi depuis quarante ans.
- **[Épisode 2, « La mer est fermée »](https://odilon.mornati.net/?episode=ep02)** : une station balnéaire dont la mer a disparu. On peut y jouer sans connaître le premier.
- **[Épisode 3, « L’écho de personne »](https://odilon.mornati.net/?episode=ep03)** : deux lunes qui ne se parlent plus, et un écho dans un bocal de cornichons.
- **[Épisode 4, « La valise du wagon 6 »](https://odilon.mornati.net/?episode=ep04)** : un train de nuit, une valise que personne ne reconnaît, et des gens qui donnent toujours un détail de trop.
- **[Épisode 5, « La planète oubliée »](https://odilon.mornati.net/?episode=ep05)** : une boîte à chapeau porte plainte, et il faut entrer dedans pour prendre sa déposition. Ses habitants cherchent leur créateur.
- **[Épisode 6, « Le Grand Prix du bobard »](https://odilon.mornati.net/?episode=ep06)** : une ville où tout le monde ment, une coupe à rendre à la meilleure menteuse du monde, et un concours où l'on inscrit de force le seul homme incapable de mentir.
- **[Épisode 7, « Odilon en trois exemplaires »](https://odilon.mornati.net/?episode=ep07)** : un tarif de groupe pour un seul voyageur, trois Odilon sur trois planètes, et un scrupule à remettre dans la chaussure de son propriétaire.
- **[Épisode 8, « La boîte n° 0 »](https://odilon.mornati.net/?episode=ep08)** : un guichet où l'on rend les gens heureux sans leur faire signer de reçu, une boîte à son nom, et une phrase que l'on avait dite une seule fois. Le dernier.

Odilon Passavant travaille au Bureau des Objets Perdus. Il voyage pour rendre ce que les gens ont perdu : un battant de cloche à un village où l'on est mardi, une bonde de baignoire à une plage sans mer, un écho à personne, une valise à quelqu'un qui jure ne pas en avoir, une planète à celui qui l'a oubliée dans un bus, une coupe à une championne qui assure ne l'avoir jamais gagnée, un scrupule à un homme trop pressé pour en avoir, et une boîte à un propriétaire introuvable. Personne n'a l'air pressé de récupérer ses affaires, et Odilon a un défaut gênant pour enquêter : il est incapable de mentir. Quand un mensonge l'arrangerait, il doit d'abord le rendre vrai.

C'est une aventure point and click dans l'esprit des classiques des années 90 : des dessins à l'encre, des personnages exagérés, des énigmes absurdes mais logiques. On ne peut ni mourir ni se bloquer, et chaque mauvaise idée a droit à sa réponse.

| | |
| --- | --- |
| ![La place du village](docs/place-fr.jpg) | ![Le garde à la porte](docs/porte-fr.jpg) |
| ![Le fournil d'Honorine](docs/fournil-fr.jpg) | ![Le carnet d'Odilon](docs/carnet-fr.jpg) |

## Comment jouer

- Un clic sur une chose ou une personne ouvre un petit menu : regarder, prendre, parler, utiliser un objet.
- La sacoche garde les objets, et le carnet garde les indices. Il donne une piste quand on la demande.
- Le bouton « ? » montre tout ce qui se clique.
- La partie s'enregistre toute seule dans le navigateur, une par épisode. Les réglages permettent d'en garder une copie dans un fichier, pour changer d'appareil.
- Sur téléphone, on joue à l'horizontale.

## Lancer le jeu chez soi

Il faut [Node.js](https://nodejs.org) 22.18 ou plus récent.

```sh
npm install
npm start
```

`npm run build` fabrique le site dans `apps/web/dist` : ce sont de simples fichiers, à poser sur n'importe quel hébergement.

## Ce qu'il y a dans le dépôt

| Dossier | Rôle |
| --- | --- |
| `packages/engine` | L'engine, commun à tous les épisodes : règles (`core.ts`), écran PixiJS, sons, interface, testeur automatique |
| `episodes/ep01`, `episodes/ep02`, `episodes/ep03`, `episodes/ep04`, `episodes/ep05`, `episodes/ep06`, `episodes/ep07`, `episodes/ep08` | Les épisodes : histoire (`src/episode.ts`), textes (`locales/`), images fabriquées (`assets/`) |
| `apps/web` | La page web qui réunit l'engine et les épisodes ; elle ne charge que celui que l'on joue |
| `art` | Les dessins vectoriels et le script qui en tire les images |

L'engine ne connaît rien de l'histoire, et un épisode ne contient aucune phrase dans son code. Pour en ajouter un, créer son dossier dans `episodes`, puis une ligne dans le catalogue de `apps/web/src/main.ts`.

## Vérifier

```sh
npm test            # essaie toutes les actions depuis tous les états : la partie se termine, sans impasse
npm run typecheck
npx playwright install chromium   # une seule fois, pour les deux commandes suivantes
npm run build && npm run play     # joue la partie entière dans un vrai navigateur (--episode=ep02 à ep08, --acte=acte2 ou acte3, --mobile, --canvas, --browser=firefox)
npm run art         # refait les images de l'épisode 1 après un changement de dessin (npm run art -- ep02 pour le 2, et ainsi de suite)
```

`CHROME_PATH=/chemin/vers/chrome` permet d'utiliser un Chrome déjà installé.

Pour essayer une partie sans rejouer le début, ajouter `?episode=ep01&chapitre=village` à l'adresse du jeu (les chapitres sont dans `chapters`, côté épisode).

## Publication

Chaque envoi sur `main` passe par [`site.yml`](.github/workflows/site.yml) : types, tests, construction, puis les trois actes de chaque épisode joués en entier dans Chromium, Firefox et WebKit. Si tout passe, le site est publié sur GitHub Pages. Une pull request fait les mêmes vérifications sans publier.

## Mesure des visites

Pour savoir si l'on joue et où l'on se bloque, le site utilise la mesure RUM d'[OpenObserve](https://openobserve.ai), sur le serveur de l'auteur, `rum.mornati.net` ([`measure.ts`](apps/web/src/measure.ts)).

- **Ce qui est envoyé** : la page ouverte, les erreurs (le type et l'endroit dans le code, pas le message), et quelques étapes : jeu prêt ou en panne, partie commencée, reprise ou finie, acte, lieu, but ou mensonge atteint, piste lue, langue changée. Elles ne portent que des noms et des nombres (épisode, langue, temps, nombre d'essais).
- **Ce qui ne l'est pas** : les clics, l'écran, la sauvegarde. Aucun cookie, aucun identifiant durable.
- **Au choix du joueur** : une case des réglages la coupe. Elle ne démarre jamais pour un robot, ni avec Do Not Track ou Global Privacy Control, ni sans jeton : une copie locale ou un fork ne mesure rien.

Le jeton public vient de la variable de dépôt `RUM_TOKEN`, et le serveur doit autoriser l'origine du site. Un nouvel épisode n'a rien à faire : les étapes viennent de ses actes, de ses lieux, de ses mensonges et de ses buts (`packages/engine/src/progress.ts`).

## Ajouter une langue

Le jeu existe en français et en anglais ; il suit la langue du navigateur, et passe à l'anglais pour les autres langues. Pour en ajouter une, copier `locales/fr.json` de chaque épisode et `packages/engine/locales/fr.json` sous le code de la langue (`de.json`), puis traduire les valeurs. La langue apparaît toute seule dans les réglages, panneaux du décor compris. Les tests signalent les phrases oubliées.

## Écriture et panneaux

- **Galindo** pour les panneaux et les titres, **Shantell Sans** pour les dialogues, **Caveat** pour le carnet. Les trois sont libres (licence OFL). Shantell Sans et Caveat couvrent aussi le cyrillique, et Shantell Sans prend le relais quand Galindo n'a pas une lettre.
- Les panneaux sont peints par le jeu (`packages/engine/src/paint.ts`) : `width` est la largeur de la planche, et un texte trop long se réduit pour y tenir ; `arc` suit sa courbe, `wear` use la peinture.
- Les bulles et les boutons sont tracés par `packages/engine/src/ink.ts`, à la taille du texte.

## Écrire une scène

Tout se passe dans le dossier `src` de l'épisode. Dans le premier : `episode.ts` (l'arrêt et la porte) et `village.ts` (la place, l'auberge, le beffroi), puis `acte2.ts` et `acte3.ts`. Dans le second, un fichier par acte, et les pistes du carnet dans `carnet.ts`. Une cible a une zone, une place où Odilon s'arrête, des verbes et des réponses aux objets. Une réplique s'écrit `'o:mures.regard'` : la lettre dit qui parle, la suite est la clé du texte. Chaque cible doit répondre à tous les objets (`_`), et un mensonge devient vrai quand sa condition `truth` est remplie. Une réplique qui parle d'une chose à découvrir porte un `when`, levé par la découverte ; le test « ne propose une réplique qu'une fois son sujet découvert » en garde des exemples.

## Fait avec

[PixiJS](https://pixijs.com), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Vitest](https://vitest.dev) et [Playwright](https://playwright.dev). La musique et les sons sont fabriqués par le navigateur, sans fichier audio.

## Licence

Le code est sous [licence MIT](LICENSE). L'histoire, les personnages, les textes et les dessins restent la propriété de leur auteur : [tous droits réservés](LICENSE-CONTENT.md). Les polices Galindo, Shantell Sans, Caveat et Atkinson Hyperlegible restent sous leur propre licence, la SIL Open Font License.
