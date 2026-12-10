# Family Arcade

Dave's family game site. Kids play these, mostly on phones and tablets.

- Repo: https://github.com/Davethulu/family-games (branch `main`)
- Live site (GitHub Pages, redeploys on every push): https://davethulu.github.io/family-games/
- Also embedded on Dave's Squarespace site via an iframe of the live URL, so pushing is all it takes to update it there too.

## Layout
- `index.html` — the menu. Games open in a full-screen iframe; the URL hash (`#game-id`) picks the game.
- `games/<id>/index.html` — one folder per game. `<id>` must match the entry in the `GAMES` list in `index.html`.

## Family Board (`board/`)
The family's TV dashboard: countdowns, calendar, screen-time minutes, music. Not a game, so it stays off the `GAMES` menu.
- `board/?demo` runs on local test data. `board/?edit` is the parent editor for phones. The TV opens the same editor with its Parents button, behind a PIN.
- Shared data lives in a Firebase Realtime Database (address in `board/config.js`), under a secret family code that devices keep from the URL hash or a one-time prompt.
- This repo is public. Never commit the family code, kids' names, or the plan's details beyond generic defaults; those belong in the database.
- iCloud events are copied into the database hourly by `.github/workflows/icloud-sync.yml`, using the `ICAL_URL` and `BOARD_CODE` repo secrets. Job logs are public, so the script must only log counts, never event details.
- A new theme needs an entry in `THEMES`, a mascot in `mascot()`, and `.theme-<id>` CSS. Keep its effects cheap, since TV processors are slow. The real checklist lives in the database, so the code's default stays generic.
- Each theme has its own material and type (web fonts with system fallbacks), not a recolor of the same cards. Numbers need lining digits, because old-style digits read badly on the TV.
- The phone editor is tap-first: prefer tap targets over typing and dropdowns, apply on the tap, and offer Undo instead of a confirm button. Lists that keep growing (themes, music channels) are dropdowns that apply on change.
- Themes inspired by real toys or games stay generic, like Word Miner: no brand names, logos or named characters, and our own drawings.
- Pit Stop (a kid's idea): each checked item plays the next pit job from `pitPlan()`, and finishing the list plays a race once per list per day on that screen (`queueRace`). Each kid's car number, color and sponsor live in `settings.cars` in the database (phone: More, then Race cars), since sponsors can include names.
- Mother Pig Country (a silly barnyard propaganda-poster parody): every name, outfit, catchphrase and slogan is in `PIG_THEME`, and kid pigs follow the order of Kids' names. Each kid's sty trough shows their checklist, or their timer while one runs (`pigTick`). No real political emblems: the emblem is a star with an egg and spoon.
- Pizzeria After Dark (a kid's idea): our own party-animal band on each kid's stage card, joining one checked item at a time (`stageHtml`). The header sign text and the quote's credit come from `settings.pizzaSign` and `settings.pizzaQuoteBy` in the database, so game and character names stay out of this file.
- Porcelain Invasion (a kid's idea, a generic parody of a toilet-invasion web series): no show names, our own drawings. Each kid's agent (camera, speaker or TV head, plus suit color) lives in `settings.agents` (phone: More, then Agents, applies on tap). Each checked item flushes one toilet and ranks the agent up (`pcHtml`); finishing the list plays the titan finale once per list per day on that screen (`queuePc`). The countdown's tank drains over the last 30 minutes.
- Thanksgiving has Mashy Potuffins, the Thanksgiving gremlin (a kid's idea, our own creature: drumstick legs, mashed-potato body, green-bean arms, dinner-roll head). He introduces himself in `fxMashy`, pops up in the gravy flood (`fxGravy`), and joins the celebration.
- After a push, the TV reloads itself within about 5 minutes (`checkForUpdate`). Until then a phone already on the new version can pick a theme the TV doesn't know yet, and the TV falls back to plain styling.
- Polish (depth, highlights, faux glass) lives in the "Polish" block at the end of the CSS. Keep it static: never animate box-shadow, filter or gradients, and no backdrop-filter. Add `?fps` to the board address to see frame rate on the TV.
- Keep the JavaScript in older syntax (`var`, XHR) and size the TV view in rem, because TV browsers are old and have odd viewports.

## Building a new game
1. Make `games/<id>/index.html`. Keep it self-contained: inline CSS/JS, no build step. If it needs a library, put the file in the game's folder (like `games/math-hopper-3d/three.min.js`) rather than loading from a CDN.
2. Add an entry to `GAMES` in `index.html` (id, title, emoji, color gradient, one-line description, tag).
3. Add a row to the games table in `README.md`.
4. It must work on touch screens, not just keyboard. When reading touch positions, copy `clientX`/`clientY` out of the Touch object at touchstart (an earlier bug read `.x`/`.y` and broke all touch input).
5. Wrap `localStorage` in try/catch and prefix keys with the game id, since all games share one origin.
6. Test locally with the `family-games` preview server (`.claude/launch.json` in the parent folder), both from the menu and with simulated touch input.
7. Commit and push to `main` — Dave has asked for games to go live this way.

## Behavior Journal (`journal/`)
A private phone log of a kid's behavior incidents for the family's psychologist. The home screen is the whole workflow without scrolling: the grounding countdown, then quick behavior buttons (plus Other), "we stayed regulated / we weren't", a context box, when it happened, and grounding in hours. "More detail" opens the full form (size, triggers, each parent, how it ended, exact times).
- Groundings stack: a new one starts when the time already owed runs out (`consequence()`), stored as `grounded.fromAt` and `untilAt` in ms. End now sets `endedAt`.
- Uses the board's database and family code (`board/config.js`), stored under `boards/<code>/journal`. A phone that already opened the board on this site picks up the code by itself.
- Has its own 4-digit PIN at `journal/pin`, separate from the TV PIN so the kids don't learn it. It locks after 30 idle minutes.
- Kids: `journal/kids` in the database (a list of names) picks who the journal is for; without it, it follows the board's `settings/kids`. One kid hides every kid picker. Parents are just Dad and Mom. Never put names or incident details in this file.
- Summary gives counts and patterns for a date range, Print / PDF, and Copy as text for emailing the psychologist.
- `journal/?demo` runs on local test data (PIN set on first open).

## Science Bee Buzzer (`games/science-bee/`)
- Questions live in `questions.json`. After changing it or `index.html`, run `node build.js` in that folder: it checks the bank and rebuilds the standalone file. See the folder's `README.md` for the format.
- A new study guide becomes a new `set` name. Study guides are inspiration, not the real questions: write original clues and cover nearby topics too. Add the guide's topics to `GUIDE` in `build.js` to check that each has 2 questions.
