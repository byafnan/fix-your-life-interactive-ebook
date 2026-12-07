# Fix Your Life

[![tests](https://github.com/afnanamirruddin/fix-your-life/actions/workflows/tests.yml/badge.svg)](https://github.com/afnanamirruddin/fix-your-life/actions/workflows/tests.yml)

**Read it:** https://afnanamirruddin.github.io/fix-your-life/ (on iPhone: Share → Add to Home Screen)

A small interactive ebook you play on your phone: 14 short stops, each with its own gesture (drag, flip, steer, flick, pinch…), based on Dan Koe's post ["How to fix your entire life in 1 day"](https://x.com/thedankoe/status/2010751592346030461). Ideas are paraphrased with credit.

Everything you write stays in your own browser (localStorage). Nothing is sent anywhere. Back up or move your answers with the code in Settings.

## Build

```
python build.py        # src/ → dist/index.html (one self-contained file)
python -m http.server 8765
```

Tests: open `http://localhost:8765/tests/test.html`. CI runs the same page in headless Chrome.

Pushing to `main` deploys `dist/` to GitHub Pages.

---

© Afnan Amirruddin. All rights reserved. Shared for viewing and learning.
