# The Lost Property Office

**English** | [Français](README.fr.md)

[![Site](https://github.com/mmornati/odilon/actions/workflows/site.yml/badge.svg)](https://github.com/mmornati/odilon/actions/workflows/site.yml)

[![Title screen: Odilon at the gate of Sursis-le-Haut](docs/title-en.jpg)](https://odilon.insertnocoin.eu/)

**[▶ Play](https://odilon.insertnocoin.eu/)**: free, in the browser, nothing to install. In English and French.

- **[Episode 1, "The Endless Tuesday"](https://odilon.insertnocoin.eu/?episode=ep01)**: a village where it has been Tuesday for forty years.
- **[Episode 2, "The Sea Is Closed"](https://odilon.insertnocoin.eu/?episode=ep02)**: a seaside resort whose sea has gone. It can be played without knowing the first one.
- **[Episode 3, "Nobody's Echo"](https://odilon.insertnocoin.eu/?episode=ep03)**: two moons that are no longer on speaking terms, and an echo in a pickle jar.
- **[Episode 4, "The Suitcase from Carriage 6"](https://odilon.insertnocoin.eu/?episode=ep04)**: a night train, a suitcase nobody recognises, and people who always give one detail too many.
- **[Episode 5, "The Forgotten Planet"](https://odilon.insertnocoin.eu/?episode=ep05)**: a hatbox files a complaint, and someone has to go inside to take its statement. Its inhabitants are looking for their creator.
- **[Episode 6, "The Grand Prix of Fibs"](https://odilon.insertnocoin.eu/?episode=ep06)**: a town where everybody lies, a cup to give back to the best liar in the world, and a contest that signs up the only man who cannot lie.
- **[Episode 7, "Odilon in Triplicate"](https://odilon.insertnocoin.eu/?episode=ep07)**: a group rate for a single traveller, three Odilons on three planets, and a scruple to put back in its owner's shoe.
- **[Episode 8, "Box No. 0"](https://odilon.insertnocoin.eu/?episode=ep08)**: a counter that makes people happy without asking them to sign a receipt, a box with his name on it, and a sentence he said only once. The last one.

Odilon Passavant works for the Lost Property Office. He travels to return what people have lost: a bell clapper to a village where it is Tuesday, a bath plug to a beach with no sea, an echo to nobody, a suitcase to someone who swears he doesn't own one, a planet to the man who left it on a bus, a cup to a champion who swears she never won it, a scruple to a man in too much of a hurry to have any, and a box to an owner who cannot be found. Nobody seems keen to get their things back, and Odilon has an awkward flaw for an investigator: he cannot lie. When a lie would help, he first has to make it true.

It is a point and click adventure in the spirit of the 90s classics: ink drawings, exaggerated characters, puzzles that are absurd but logical. You cannot die or get stuck, and every bad idea gets its own reply.

| | |
| --- | --- |
| ![The village square](docs/square-en.jpg) | ![The guard at the gate](docs/gate-en.jpg) |
| ![Honorine's bakehouse](docs/bakehouse-en.jpg) | ![Odilon's notebook](docs/notebook-en.jpg) |

## How to play

- Click a thing or a person to open a small menu: look, take, talk, use an item.
- The satchel holds your items and the notebook holds your clues. It gives a hint when you ask for one.
- The "?" button shows everything that can be clicked.
- The game saves itself in the browser, once per episode. The settings let you keep a copy in a file, to move to another device.
- On a phone, play sideways.

## Run it locally

Requires [Node.js](https://nodejs.org) 22.18 or later.

```sh
npm install
npm start
```

`npm run build` puts the site in `apps/web/dist`: plain files that any web host can serve.

## What is in the repository

| Folder | Role |
| --- | --- |
| `packages/engine` | The engine shared by all episodes: rules (`core.ts`), PixiJS stage, sound, interface, automatic tester |
| `episodes/ep01`, `episodes/ep02`, `episodes/ep03`, `episodes/ep04`, `episodes/ep05`, `episodes/ep06`, `episodes/ep07`, `episodes/ep08` | The episodes: story (`src/episode.ts`), texts (`locales/`), generated images (`assets/`) |
| `apps/web` | The web page that brings the engine and the episodes together; it only loads the one being played |
| `art` | The vector drawings and the script that turns them into images |

The engine knows nothing about the story, and an episode has no sentences in its code. To add an episode, create its folder in `episodes`, then add a line to the catalogue in `apps/web/src/main.ts`.

## Checks

```sh
npm test            # tries every action from every state: the game can always be finished, with no dead end
npm run typecheck
npx playwright install chromium   # once, for the next two commands
npm run build && npm run play     # plays the whole game in a real browser (--episode=ep02 to ep08, --acte=acte2 or acte3, --mobile, --canvas, --browser=firefox)
npm run art         # rebuilds the images of episode 1 after a drawing changes (npm run art -- ep02 for episode 2, and so on)
```

Set `CHROME_PATH=/path/to/chrome` to use a Chrome that is already installed.

To try a part of the game without replaying the beginning, add `?episode=ep01&chapitre=village` to the game's address (the chapters are listed in `chapters`, in each episode).

## Publishing

Every push to `main` runs [`site.yml`](.github/workflows/site.yml): types, tests, build, then the three acts of the episodes concerned played from start to finish in Chromium, Firefox and WebKit. If everything passes, the site is published to GitHub Pages. A pull request runs the same checks without publishing.

Which episodes are played depends on the files changed since the last successful run on `main` (the rule is in [`apps/web/parties.ts`](apps/web/parties.ts)): none for the documentation, only the episode concerned for a change inside `episodes/epNN`, all of them for anything else. After a merge, [Ichnos](https://github.com/mmornati/ichnos) avoids playing again what the pull request already passed on the same files. Every episode is played each Monday, and on demand with “Run workflow”.

## Measuring visits

The published site collects a small amount of anonymous usage data, which players can switch off in the settings. A local copy or a fork collects nothing.

## Adding a language

The game comes in French and English. It follows the browser's language, and uses English for any other. To add one, copy `locales/fr.json` in each episode and `packages/engine/locales/fr.json` to the language's code (`de.json`), then translate the values. The language then shows up in the settings by itself, and the signs in the scenery are translated too. The tests report missing sentences.

## Lettering and signs

- **Galindo** for signs and titles, **Shantell Sans** for dialogue, **Caveat** for the notebook. All three are free to use (OFL licence). Shantell Sans and Caveat also cover Cyrillic, and Shantell Sans takes over when Galindo lacks a letter.
- The game paints the signs itself (`packages/engine/src/paint.ts`): `width` is the width of the board, and text that is too long shrinks to fit; `arc` follows its curve, `wear` ages the paint.
- Speech bubbles and buttons are drawn by `packages/engine/src/ink.ts`, to the size of the text.

## Writing a scene

Everything happens in the episode's `src` folder. In the first episode: `episode.ts` (the bus stop and the gate) and `village.ts` (the square, the inn, the belfry), then `acte2.ts` and `acte3.ts`. In the second, one file per act, with the notebook's hints in `carnet.ts`. A target has an area, a spot where Odilon stops, verbs, and replies to items. A line is written `'o:mures.regard'`: the letter says who is speaking, the rest is the text's key. Every target must reply to every item (`_`), and a lie becomes true once its `truth` condition is met. A line about something still to be discovered carries a `when`, which the discovery unlocks; the test named « ne propose une réplique qu'une fois son sujet découvert » (a line is only offered once its subject has been discovered) keeps examples.

## Made with

[PixiJS](https://pixijs.com), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev), [Vitest](https://vitest.dev) and [Playwright](https://playwright.dev). The music and sounds are made by the browser, with no audio files.

## Licence

The code is under the [MIT licence](LICENSE). The story, characters, texts and drawings remain the property of their author: [all rights reserved](LICENSE-CONTENT.md). The Galindo, Shantell Sans, Caveat and Atkinson Hyperlegible fonts keep their own licence, the SIL Open Font License.
