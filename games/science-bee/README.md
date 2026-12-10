# Science Bee Buzzer

Practice for a buzzer-style elementary science bee. Questions are read out loud, the clues go from hard to easy, and buzzing early earns more points. This is a homemade game, not connected to the National Science Bee.

| File | What it is |
|---|---|
| `questions.json` | The question bank. Edit this one. |
| `index.html` | The game. It loads `questions.json`. |
| `science-bee-standalone.html` | The game with the questions built in, in one file. Made by `build.js`, so don't edit it by hand. |
| `build.js` | Checks the questions and rebuilds the standalone file. |
| `sw.js`, `manifest.webmanifest`, `icon*.png` | Offline play and the Home Screen icon. |

## Put it on the iPad (best way)
1. In Safari, open https://davethulu.github.io/family-games/games/science-bee/
2. Tap Share, then **Add to Home Screen**.
3. Open it once from the new icon while online. After that it also works with no internet.

Use the icon every time. The Home Screen app and Safari can keep separate scores.

## Use the standalone file
Send `science-bee-standalone.html` to the iPad with AirDrop, iCloud Drive or email. Tapping it in the Files app may only show a preview where the buttons don't work. If that happens, use the Home Screen way above, or open the file in an app that runs web pages. It works in any browser on a computer.

## No sound?
Turn up the volume while a question is being read, and turn off Silent Mode in Control Center. For a nicer voice, download an Enhanced one in the iPad's Settings app, under the Accessibility settings for spoken content, then pick it in the game's settings.

## Grown-up settings
**Press and hold** the gear on the home screen for about a second. You can change the reading speed, voice, answer time, round length, subjects, question sets, study guide only, and reset progress.

## Add questions or a new set
Add entries to the list in `questions.json`:

```json
{
  "id": "astro-mars-02",
  "set": "Blue Set",
  "category": "Astronomy",
  "topic": "Mars",
  "clues": ["Hard clue.", "Medium clue.", "Easier clue.", "For the point, name this red planet."],
  "answer": "Mars",
  "acceptable": ["Mars", "Planet Mars"],
  "choices": ["Mars", "Venus", "Jupiter", "Mercury"],
  "funFact": "One short sentence.",
  "source": "study-guide"
}
```

- `set` is any name you like. A new name gets its own on/off button in settings, so you can practice one set at a time.
- `source` is `study-guide`, `further-study` or `extra`. Questions marked `extra` follow the "Extra questions" switch instead of the set buttons.
- `category` must be one of: Biology & Anatomy, Astronomy, Chemistry, Engineering, Earth Science, Math, Physics, Scientists & Discovery.
- Use 3 to 5 clues. Start the last one with `For the point, ` because Lightning Round shows only that clue.
- Keep old `id`s the same, because progress is saved under them.

Then run `node build.js`. It stops and tells you about repeated ids, missing choices, or clues that give away the answer. To publish, commit and push.

## How it counts
- Buzz points: 30 in clue 1, 20 in clue 2, 15 in clue 3, 12 in clue 4 of a five-clue question, and 10 in the last clue or after it.
- A question goes on the Missed list when it is wrong, runs out of time, or never gets a buzz. Two right answers in a row take it off.
- A right answer in Lightning Round does not count toward mastering a question, because only the easiest clue is shown.

## Fact check
These were left out or worded carefully because sources disagreed or were weak:
- **Milk as a Tyndall effect example**: left out. Sources disagree on whether milk shows it.
- **Blue eyes and blue sky as Tyndall effect examples**: left out. They are often explained in other ways.
- **How strong Lippershey's telescope was** (often given as 3x): left out. The exact design isn't known. His birthplace is left out too.
- **Margaret Hamilton inventing the term "software engineering"**: worded as "helped make the term popular."
- **Double-hull ship rules after the Exxon Valdez spill**: left out. Not confirmed.
- **Big Bounce**: worded as an unproven idea.
- **Exxon Valdez spill size**: "about 11 million gallons" is the usual figure, but some estimates are higher.

The trickier study-guide terms were checked against web sources. Most other clues are standard textbook facts written from general knowledge, not looked up one by one, so if something looks off, trust his book and fix the clue.
