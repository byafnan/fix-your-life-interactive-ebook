# Interactive Ebook: "Fix Your Life" Companion — Design

Date: 2026-12-07
Source: Dan Koe, "How to fix your entire life in 1 day" (X article, 2026-01-12) — https://x.com/thedankoe/status/2010751592346030461

## Intent and why

A personal, free, interactive ebook for one reader (the owner). Goal: become more productive and positive, let go of past regrets, and feel passionate about their work and research again. Reading the article didn't help: the ideas made sense but didn't stick. So this book turns every idea into something you **do and see**, in short sessions.

**How it's used:** on any device (phone, tablet or computer), in bed before sleep or in free moments, like scrolling. Sessions are 3–5 minutes. You can stop anywhere and it resumes where you left off.

**What "fun" means to the owner:** sliders, drag-and-drop, animations, visualisations. Each level must use a **different** main mechanic. Repetition is the failure mode.

## Goals

- 14 bite-sized levels in 3 acts, each with its own main interaction.
- Every idea from the article is taught in original, plain, short wording, with one interaction per idea.
- The article's protocol questions (renumbered) are all included, reshaped for bedtime use.
- Answers persist on the device, and progress resumes automatically.
- The ending produces a personal "game sheet" image that can be saved as a wallpaper.
- A "carry into tomorrow" card ends each session. On the next open, the book asks how it went.

## Non-goals

- No accounts, sync, cloud storage, sharing, social features, or branding.
- No push notifications or scheduled reminders.
- No AI features. The book never writes answers for the reader (the article says not to outsource this thinking).
- No reproduction of the article's text.

## Anti-goals (a failure even if it works)

- Walls of text. No card has more than about 40 words of reading.
- The same gimmick twice. A level that feels like a previous one has failed.
- Guilt-tripping, or leaving the reader stuck in regret. Anti-vision is fuel, and it is always followed by release and a forward-looking vision.
- Feeling like homework. Writing prompts are short and skippable, and a skip never blocks progress.
- Hype or energising design. It is used at bedtime, so the tone is calm, warm, and quietly encouraging.

## Constraints

- **Copyright:** all prose is original paraphrase. Quote at most one short line (under 15 words) from the article, with credit. There is a credit card with a link to the original article at the start and at the end.
- **Mobile first:** works one-handed at 360–430px width, uses touch (pointer events) with large tap targets, and has no horizontal scroll. It still works on desktop with a mouse.
- **Dark by default**, easy on the eyes at night, with a light theme that follows system preference.
- **Privacy:** answers are stored only in that browser's localStorage, with every read and write wrapped in try/catch. The book still works if storage is unavailable (progress just won't persist). There is a visible "erase all my answers" option in settings.
- **Delivery (chosen approach A):** one self-contained `index.html` using vanilla JS, CSS animations, SVG and canvas. Fonts may come from Google Fonts; any library must be a pinned version from cdnjs (none expected). It is published as a web page on GitHub Pages and opened on the phone in Safari (Add to Home Screen).

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Single HTML file, published as a static web page | Fastest to build, nothing to run, easy to iterate. Answers stay on one device. |
| B | Installable web app (PWA) on GitHub Pages | Works offline and has an app icon, but needs a GitHub setup and a public URL. Easy to migrate to later. |
| C | React + animation library | Smoother physics, but a heavier build step and harder to tweak. Not needed for these interactions. |

The owner picked A: usable tonight, and B remains an option later.

## Structure

### Shell (shared, consistent across levels)
- **Home / map:** a vertical path of 14 level nodes grouped into 3 acts, showing locked, current and done states. Tapping the current or a done level opens it. Levels unlock in order.
- **Level view:** a stack of swipeable/tappable cards with a progress dots strip at the top, an XP bar, and a single "next" control. Back is allowed.
- **Card rhythm inside a level:** short read, then interaction, then visual payoff, then optional one-line write. Two cards of the same kind never appear back to back.
- **XP:** small, for finishing cards and levels. It's cosmetic only.
- **Tomorrow card:** ends each session (on level completion, or when the reader taps "done for tonight"). It shows one daytime prompt to carry into tomorrow, rotating through the article's 6 timed prompts plus 3 extras. On the next open, a check-in card asks "Yesterday's question: what did you notice?" with an optional one-line answer, which is saved to a small journal.
- **Journal:** a list of everything the reader wrote, by level, read-only plus edit.
- **Settings:** theme, erase data, credits.

### Act I — Understand (the 5 ideas)

| # | Level | Idea (paraphrased) | Main mechanic |
|---|---|---|---|
| 1 | You before results | Results follow identity. Change who you are first, then actions follow. Live the lifestyle before you reach the outcome. | **Drag-sort:** habit chips go into "Me now" and "Me I'm becoming" zones. Some starter chips are provided, and the reader can add their own. The visual "gap" between the zones is shown. |
| 2 | Secret goals | All behavior serves a goal, often an unconscious, protective one. | **Flip cards:** a behavior on the front ("I procrastinate"), the hidden goal on the back ("…so I'm never judged"). 4–5 examples, then the reader writes their own pair. |
| 3 | The identity loop | Goal, then lens, then filtered information, then action, then repetition, then identity, then defending it, then new goals. The loop can be broken where identity gets defended. | **Animated SVG loop** of the 9 steps cycling continuously. The reader taps the right link (identity → defend) to crack it, with a shatter animation. A wrong tap gives a gentle hint. |
| 4 | Levels of mind | 9 stages of ego development, from Impulsive to Unitive. | **Staircase + slider:** sliding up the stairs reveals each stage with a one-line scenario. Then: "Which step sounds most like you lately?" The pick is saved, and there's a nudge toward the next step up. |
| 5 | Steering | Intelligence means getting what you want: goal, act, sense, compare, correct (cybernetics). Quitting after a roadblock is the real failure. | **Mini steering game:** drag to steer a small ship toward a star while wind pushes it off course. Each correction triggers a "sense, compare, correct" label. Then: "Any problem is solvable on a long enough timescale." |

### Act II — Dig (the excavation, reshaped for bedtime)

| # | Level | Article questions | Main mechanic |
|---|---|---|---|
| 6 | What you tolerate | Q1 dissatisfaction tolerated; Q2 three repeated complaints; Q3 what an observer would conclude you want; Q4 the unbearable truth | **Tolerance meter sliders** ("how much has this bugged me?") plus complaint **bubbles** that grow with the slider. The reader taps a bubble to "see it from outside" (Q3), and the bubble turns transparent to reveal the hidden want. Q4 is written into a card that can be kept private (blurred until tapped). |
| 7 | The road you're on | Q5 average Tuesday in 5 years with no change; Q6 the same at 10 years; Q7 end of life; Q8 who already lives that future | **Timeline scrubber:** drag along now → 5y → 10y → end. The scene darkens and fogs as it moves, with prompts at each stop. Q8 is a silhouette the reader names. |
| 8 | Your armor | Q9 the identity you'd give up and its social cost; Q10 the most embarrassing reason you haven't changed; Q11 what self-protection guards and what it costs | **Armor removal:** a figure wears armor pieces, each labeled from a question. The reader writes an answer, then drags that piece off. The figure gets lighter and brighter. |
| 9 | Let it go | Owner-specific addition: release past regrets | **Release ritual:** the reader types regrets (or one word each). Each is dragged into water or the sky, where it dissolves into particles (canvas). A closing line reframes regret as information, not a sentence. Regret text is **not** stored after release; only a count is kept. |
| 10 | The Tuesday you want | Q12 an average Tuesday 3 years out, ignoring practicality; Q13 "I am the type of person who…"; Q14 what you'd do this week as that person | **Morph slider:** a "Tuesday" scene card blends from the Level 7 version into the new one as the reader slides. Q13 is a **sentence builder** with tappable fragments plus free text. Q14 is a single quick-pick action. |

### Act III — Build (synthesis and the game)

| # | Level | Article content | Main mechanic |
|---|---|---|---|
| 11 | Name the enemy | Synthesis Q1: why you've been stuck; Q2: the real enemy (an internal pattern, not people or circumstances) | **Boss creator:** the reader names the enemy pattern and picks its look from a few simple SVG monster parts (eyes, shape, color). The boss is reused in Level 14. |
| 12 | Compress | Synthesis Q3: one sentence on what life must not become; Q4: one sentence on what you're building | **Compressor:** earlier answers from L7/L10 float as word tiles. The reader drags the key ones into a press, then writes the single sentence, and the press squeezes it into a glowing "line." Each sentence is capped at about 20 words. |
| 13 | Lenses | Goals are lenses, not finish lines: 1-year (proof the old pattern is broken), 1-month (what must be true), daily (2–3 time-blockable actions) | **Zoom lens:** a telescope/zoom slider moves through year → month → tomorrow. Each zoom stop holds one input. The daily stop lets the reader add 2–3 quests with a time chip. |
| 14 | Your game | Life as a game: anti-vision (stakes), vision (win condition), 1-year mission, 1-month boss fight, daily quests, constraints (rules) | **Rings assemble:** six concentric rings fly in one by one, built from earlier answers, plus a "constraints" input (1–3 rules). The boss from L11 sits as the month's boss fight. Ends with a **wallpaper export**: the sheet is rendered to a 1080×2340 canvas and shown as an image so the reader can long-press to save it (and a download link where supported). |

### After completion
The map stays. The game sheet is accessible from home and editable (it re-renders the wallpaper). The tomorrow and check-in cards keep rotating nightly. Any level can be replayed.

## Content and tone

- Second person, warm, short sentences, no jargon. One idea per card.
- Each level opens with a one-line hook and ends with a one-line takeaway.
- Credit: "Based on ideas from Dan Koe's article…", with the link, on the intro and credits cards. The book does not imply endorsement.

## Visual direction

- Night palette: deep ink background, soft warm accent (ember/amber) for progress and payoff moments, a cool secondary for the "vision" side. The light theme is a soft paper version.
- One expressive display font for headings, one readable sans for body.
- Motion is purposeful and gentle (200–600ms ease) and respects `prefers-reduced-motion` (in that mode, animations become simple fades).

## Data (localStorage, one JSON key)

`{ version, progress: {current, completed[], cardIndex, maxCard}, xp, xpKeys, answers: {L1..L14 fields}, regretReleasedCount, tomorrow: {promptIndex, lastShownDate, lastPrompt, checkins[]}, settings: {theme}, introSeen }`. The source of truth is `defaultState()` in `src/js/core/store.js`.

## Decisions settled after review (designer's calls, owner can override)

1. **Storage.** The book is hosted on GitHub Pages, and answers live in that site's localStorage, which survives redeploys. They are lost only in private windows, when site data is cleared, or when a browser evicts an unused site (Safari does this after 7 days unless the book is on the Home Screen). The app asks for persistent storage. To guard against loss anyway, **Backup / Restore** in Settings copies all answers as a text code, or pastes one back in. There's no server storage. The game sheet is shown as an image to save by long-press or right-click. Google Fonts load the type, with system fonts as a fallback.
2. **Gesture variety.** No gesture type is used in back-to-back levels, and no level reuses another level's whole interaction. Final main gestures:
   - L1 drag-sort
   - L2 tap-flip
   - L3 tap the right moment on a moving loop
   - L4 **swipe up to climb** the stairs (not a slider)
   - L5 continuous steering drag
   - L6 **press-and-hold to inflate** complaint bubbles (not sliders), and tap to see through them
   - L7 timeline scrubber (the first slider in the book)
   - L8 **tap to unbuckle** armor pieces, which fall away with a little physics
   - L9 **flick upward** to release regrets as lanterns or particles
   - L10 **tap fragments** in the sentence builder, with a crossfade toggle between the old and new Tuesday
   - L12 drag tiles into the press
   - L13 **pinch to zoom**, with a slider fallback
   - L14 tap to lock each ring into place
3. **Pacing.** The reader may play as many levels per night as they like. Unlocks come from completion, not time. After each level: "Next level" or "Done for tonight". Only "Done for tonight" (or closing mid-level after at least one card) produces the single tomorrow card. The check-in appears on the first open on a **different calendar day** than the last tomorrow card. Every card position autosaves, so long Act II levels can be stopped at any card.

## Appendix: source content (paraphrased from the article; use as the content basis)

**9 stages (L4):** Impulsive · Self-Protective · Conformist · Self-Aware · Conscientious · Individualist · Strategist · Construct-Aware · Unitive. (The article guesses most readers sit between 4 and 8.)

**Identity loop (L3):** want a goal → see reality through it → notice only what serves it → act and get feedback → repeat until automatic → it becomes "I am the type of person who…" → defend it for consistency → it shapes new goals. Break between "becomes identity" and "defend it."

**Feedback loop (L5):** goal → act → sense → compare → act again. Examples: ship, thermostat, insulin. Agency + opportunity + intelligence.

**Excavation questions (L6–L10), renumbered:**
1. What steady, low-level dissatisfaction have you learned to put up with?
2. Name three complaints you've repeated this past year but never acted on.
3. For each one, what would someone watching only your behavior think you actually want?
4. What truth would be unbearable to admit to someone you deeply respect?
5. With 5 years of no change, describe an ordinary Tuesday: waking, body, first thought, people around you, the workday, how you feel at 10pm.
6. The same at 10 years: what did you miss, which doors closed, who stopped expecting things from you?
7. At the end of life: what did it cost, and what did you never feel, try, or become?
8. Who is already living that future, and how do you feel about becoming them?
9. Which identity would you have to give up, and what would it cost you socially?
10. What's the most embarrassing reason you haven't changed?
11. If your behavior is self-protection, what is it protecting, and what does that protection cost?
12. Ignoring practicality: an ordinary Tuesday 3 years from now, if you changed.
13. What would you have to believe for that life to feel natural? Start with "I am the type of person who…"
14. What would you do this week if you were already that person?

**Synthesis (L11–L12):** S1 what now feels most true about why you've been stuck; S2 the real enemy (an inner pattern or belief, not people or circumstances); S3 one sentence on what you refuse to let life become; S4 one sentence on what you're building toward.

**Lenses (L13):** 1-year (one concrete thing proving the old pattern is broken), 1-month (what must be true to keep that possible), daily (2–3 actions to time-block tomorrow).

**Game components (L14):** anti-vision (the stakes) · vision (how you win) · 1-year mission · 1-month boss fight · daily quests · constraints (rules).

**Tomorrow prompts (rotate):**
- What am I avoiding right now by doing this?
- If someone filmed my last two hours, what would they say I want?
- Am I moving toward the life I fear or the life I want?
- What important thing am I pretending isn't important?
- What did I do today to protect my image rather than out of real desire?
- When did I feel most alive today, and when most dead?
- What would change if I stopped needing people to see me as [the old identity]?
- Where am I trading aliveness for safety?
- What's the smallest version of the person I'm becoming that I could be tomorrow?

**Three phases of a big change (intro or outro card):** dissonance (fed up) → uncertainty (experiment) → discovery (rapid progress).

## Left to the builder

- Exact wording of all cards (within tone and length rules), starter habit chips, flip-card examples, stage scenarios.
- Specific visuals, animations, SVG art, font choice, and colors within the direction above.
- Game tuning for Level 5 (wind strength, win condition).
- Code organisation inside the single file.
- XP amounts.
