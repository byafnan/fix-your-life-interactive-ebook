# Fix Your Life

[![tests](https://github.com/byafnan/fix-your-life-interactive-ebook/actions/workflows/tests.yml/badge.svg)](https://github.com/byafnan/fix-your-life-interactive-ebook/actions/workflows/tests.yml)

A small interactive ebook you play rather than read. It has 14 short stops of a few minutes each. Every stop uses a different interaction (drag, flip, steer a boat, hold, flick a lantern, pinch to zoom…), so no two feel the same. The ideas come from Dan Koe's post ["How to fix your entire life in 1 day"](https://x.com/thedankoe/status/2010751592346030461). They are paraphrased and credited inside the book.

**Read it:** https://byafnan.github.io/fix-your-life-interactive-ebook/

It works on phones, tablets and computers, with touch, mouse or keyboard.

## Using it

| Device | Make it feel like an app |
| --- | --- |
| iPhone / iPad | Safari → Share → **Add to Home Screen** |
| Android | Chrome → ⋮ → **Add to Home screen** |
| Computer | Bookmark it, or in Chrome/Edge use **Install app** in the address bar |

- **Your answers stay on your device.** They are saved in the browser's local storage, and nothing is sent anywhere. The only network request is for the fonts.
- **Each browser keeps its own copy.** A phone and a laptop don't share answers. To move them, copy the code in **Settings → Back up**, then paste it into **Settings → Restore** on the other device.
- **Back up now and then.** A browser can clear site data. Safari, for example, clears a site you haven't opened for 7 days unless it's on the Home Screen. The book asks the browser to keep its data, but a backup code is the only guarantee.
- **Starting again.** **Reset everything**, at the end of the trail, erases every answer and all XP and progress. It asks twice before it does anything.
- **Released regrets (stop 9) are never stored.** Only a count is kept.

## Develop

You need Python 3 and nothing else: no npm and no dependencies.

```
git clone https://github.com/byafnan/fix-your-life-interactive-ebook.git
cd fix-your-life-interactive-ebook
python build.py              # src/ → dist/index.html, one self-contained file
python -m http.server 8765   # then open http://localhost:8765/dist/index.html
```

- **Tests:** open http://localhost:8765/tests/test.html. The heading shows `ALL PASS (n)` or the failures. CI runs the same page in headless Chrome.
- **Jump to a stop:** open `dist/index.html#dev-level-7` to start at stop 7, ignoring the lock. This is for testing only.

### How it is built

```
src/
  index.template.html   page shell; build.py fills in /*__CSS__*/ and /*__JS__*/
  css/                  base.css (colours, themes, reduced motion) · ui.css (screens) · levels.css (per stop)
  js/core/
    store.js            saved state: load, save, repair bad data, backup codes
    progress.js         rules: unlocking, XP, nightly prompt and check-in
    content.js          all book text: stop titles, questions, prompts, credit
    gestures.js         drag, hold, flick, pinch; animation loops that stop on screen change
  js/ui/
    shell.js            screens (intro, trail, stop player, journal, settings) and the card engine
    wallpaper.js        draws the final "game sheet" image on a canvas
  js/levels/l01–l14.js  one file per stop
  js/main.js            starts the app
tests/                  test.html loads src/ directly, then specs.js
```

- **No framework.** The files are plain scripts that share one global, `window.FL`. `build.py` joins them in a fixed order, so a file can use anything loaded before it. The build stops if any file is missing.
- **State** is one JSON object in `localStorage` under `fixlife.v1` (see `defaultState()` in `store.js`). On load it is merged over the defaults, so a missing field gets its default and a field of the wrong type is repaired, not loaded. Data saved by a different version resets to the defaults.
- **A stop** is `FL.levels[n] = { gesture, cards: [...] }`. Each card has a `type`:
  - `read`: text only;
  - `interact`: a figure to play with;
  - `write`: a question to answer;
  - `payoff`: shows what the reader made.

  A card may have a `render(el, ctx)` function. `ctx` gives the card:
  - `ctx.answers`: that stop's saved answers;
  - `ctx.save()`: saves the state;
  - `ctx.done()`: enables Next;
  - `ctx.xp(points, key)`: pays a reward once per `key`.
- **Content rules** are checked by the tests:
  - no card has more than 40 words;
  - two cards in a row never share a type;
  - every stop uses a different gesture.

### Adding or changing a stop

1. Edit `src/js/levels/lNN.js`, and its text in `src/js/core/content.js`.
2. Give every one-time reward its own key, for example `ctx.xp(3, 'L8.piece.' + i)`. Otherwise going back and forward pays it again.
3. Run the tests, then try the stop at `#dev-level-NN` on a narrow window and on a wide one.

## Deploy

Pushing to `main` runs two GitHub Actions workflows:
- `tests.yml` builds the book and runs the tests in headless Chrome.
- `pages.yml` builds `dist/` and publishes it to GitHub Pages.

---

© Afnan Amirruddin. All rights reserved. Shared for viewing and learning.
