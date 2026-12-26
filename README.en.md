# The Lost Property Office

*[Version française](README.md)*

[![Site](https://github.com/mmornati/odilon/actions/workflows/site.yml/badge.svg)](https://github.com/mmornati/odilon/actions/workflows/site.yml)

[![Title screen: Odilon at the gate of Sursis-le-Haut](docs/title-en.jpg)](https://odilon.mornati.net/)

**[▶ Play](https://odilon.mornati.net/)**: free, in the browser, nothing to install. In English and French.

- **[Episode 1, "The Endless Tuesday"](https://odilon.mornati.net/?episode=ep01)**: a village where it has been Tuesday for forty years.
- **[Episode 2, "The Sea Is Closed"](https://odilon.mornati.net/?episode=ep02)**: a seaside resort whose sea has gone. It can be played without knowing the first one.
- **[Episode 3, "Nobody's Echo"](https://odilon.mornati.net/?episode=ep03)**: two moons that are no longer on speaking terms, and an echo in a pickle jar.
- **[Episode 4, "The Suitcase from Carriage 6"](https://odilon.mornati.net/?episode=ep04)**: a night train, a suitcase nobody recognises, and people who always give one detail too many.
- **[Episode 5, "The Forgotten Planet"](https://odilon.mornati.net/?episode=ep05)**: a hatbox files a complaint, and someone has to go inside to take its statement. Its inhabitants are looking for their creator.
- **[Episode 6, "The Grand Prix of Fibs"](https://odilon.mornati.net/?episode=ep06)**: a town where everybody lies, a cup to give back to the best liar in the world, and a contest that signs up the only man who cannot lie.
- **[Episode 7, "Odilon in Triplicate"](https://odilon.mornati.net/?episode=ep07)**: a group rate for a single traveller, three Odilons on three planets, and a scruple to put back in its owner's shoe.
- **[Episode 8, "Box No. 0"](https://odilon.mornati.net/?episode=ep08)**: a counter that makes people happy without asking them to sign a receipt, a box with his name on it, and a sentence he said only once. The last one.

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
npm start        # play locally
npm test         # tries every action from every state: the game can always be finished
npm run build    # static site in apps/web/dist
```

## What is in the repository

- `packages/engine`: the engine shared by all episodes (rules, PixiJS stage, sound, interface, automatic solver)
- `episodes/ep01`, `episodes/ep02`, `episodes/ep03`, `episodes/ep04`, `episodes/ep05`, `episodes/ep06`, `episodes/ep07`, `episodes/ep08`: the episodes (story, texts, generated images)
- `apps/web`: the web page, which only loads the episode being played
- `art`: vector drawings and the script that turns them into images

To add a language, copy the `fr.json` files (`locales` in each episode, `packages/engine/locales`) to `<language>.json` and translate the values. The language then shows up in the settings, and the tests report missing sentences. No text lives in code or images.

Every push to `main` runs [`site.yml`](.github/workflows/site.yml): types, tests, build, then the three acts of each episode played from start to finish in Chromium, Firefox and WebKit. If everything passes, the site is published to GitHub Pages.

## Measuring visits

To know whether people play and where they get stuck, the site uses [OpenObserve](https://openobserve.ai) RUM on the author's own server, `rum.mornati.net`. It sends the page opened, errors (type and position in the code, not the message), and a few named steps: game ready or failed, started, resumed or finished, act, place, goal or lie reached, hint read, language changed. They carry names and numbers only. No clicks, no screen recording, no cookie, no lasting identifier. A box in the settings switches it off, and it never starts for robots, with Do Not Track or Global Privacy Control, or in a local copy or fork.

## Licence

The code is under the [MIT licence](LICENSE). The story, characters, texts and drawings remain the property of their author: [all rights reserved](LICENSE-CONTENT.md). The Galindo, Shantell Sans, Caveat and Atkinson Hyperlegible fonts keep their own licence, the SIL Open Font License.
