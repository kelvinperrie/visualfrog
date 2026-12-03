# Visual Frog — Plan

## Goal
A single-page joke game: "Would you like to play a game? You have to not look at the frog."
Clicking **Play** immediately shows a frog and "You looked at the frog, you lose." A **Start over**
button returns to the start screen.

## Approach
- Plain HTML + CSS + a few lines of vanilla JavaScript. Runs by double-clicking `index.html` —
  no server, no build step.
- No library needed: the logic is just toggling two screens. (Alpine.js would also work nicely via
  `x-show`, but it would add a CDN dependency for ~5 lines of JS. Happy to switch if preferred.)

## Structure
```
visualfrog/
  index.html    – markup for both screens, links style.css and script.js
  style.css     – layout and styling
  script.js     – show/hide screens on button clicks
  PLAN.md       – this file
  REFERENCES.md – any references/sources used
```
Decision: separate files (confirmed).

## Page behaviour
1. **Start screen** (visible on load)
   - Heading/text: "Would you like to play a game?"
   - Subtext: "You have to not look at the frog."
   - Button: **Play**
2. **Lose screen** (hidden on load)
   - ASCII-art frog in a `<pre>` block
   - Text: "You looked at the frog, you lose."
   - Button: **Start over**
3. Clicking **Play** hides the start screen and shows the lose screen; **Start over** does the reverse.
   Implemented by toggling a `hidden` attribute/class — no page reload.

## The frog (ASCII art)
- Displayed in a `<pre>` element with a monospace font so spacing is preserved.
- Style: small, about 8 lines tall. Changed to a **more realistic** sitting frog (bulging eyes, wide
  mouth, front legs, folded back legs), shown **below** the "you lose" text.
- **Blinks:** the `@` eyes are wrapped in `<span class="eye">` and a CSS animation hides them for
  ~0.2s every 3.5s (pure CSS, no JavaScript).
- I'll draw an original frog rather than copy one from the web, so there's
  nothing to credit. If we later decide to use an existing piece, it gets credited in `REFERENCES.md`
  (many ASCII artists sign their work with initials — we'd keep those).
- Optional styling: green text colour, centred, slightly larger font.

## Won / lost counters (confirmed)
- A small scoreboard shown on both screens, **below the buttons**: **Won: 0 · Lost: N**.
- Clicking **Play** adds 1 to Lost. Won can never go up. That's the joke: it stays at 0 forever.
- Counts are saved in the browser's `localStorage` so they survive refreshing or reopening the
  file. (Works when opening the file directly in Chrome, Edge and Firefox, with no server needed.)
- A small, subtle **Reset scores** button is fixed in the bottom-right corner; it sets both
  counts back to 0 (no confirmation prompt).

## Fly easter egg
- On the **third loss** (when Lost becomes 3), a tiny ASCII fly (`\o/` / `-o-`, flapping) enters from
  the left, wobbles across and flies off the top of the screen over ~3 seconds.
- Driven by JavaScript (`requestAnimationFrame`), starts ~0.6s after the lose screen appears.
- On the **sixth loss**, the fly enters from the right, does one full loop around the middle of the
  screen, then leaves out the right again (~6 seconds).
- Each flight is a "path" function in `script.js`, so new flights are easy to add.
- Uses the saved Lost count, so each happens once per score history; resetting scores lets them happen again.

## Start over button messages
The Start over button text changes on certain losses (other losses show "Start over"):
- **9th:** "Look, you're not very good at this game, maybe play something else? Start over if you really want"
- **11th:** "There is no shame in giving up"
- **12th:** "This is embarrassing for both of us"
- **13th and beyond:** "I'm sorry, you're not cut out for this, I'm cutting you off", and the
  button is **disabled** (greyed out). The player stays stuck on the lose screen, even after a
  refresh and another Play, until they click **Reset scores**, which re-enables it.
- The button is capped at 24rem wide so long text wraps.

## Achievements
Pop up as toast messages in the top-right ("🏆 Achievement unlocked" + name), slide in, and fade
out after ~8 seconds. Several can stack.

| Achievement | Unlocked when |
|---|---|
| Lose the game | 1st loss |
| Dedicated loser | 2nd loss |
| Extreme loser behaviour! | 6th loss |
| Mama should have raised a quitter | 11th loss |
| Can't take a hint | 13th loss |
| Wants to start losing all over again | Reset scores button pressed |
| Don't touch the frog | Clicking on the frog |
| I said don't touch the frog | Clicking on the frog a second time |
| Try touching it without a pointer wise guy | Clicking on the frog a third time; the mouse pointer then becomes invisible while over the frog (until achievements are reset) |
| You've won nothing anyway | Reset achievements button pressed |
| You know what, you can't have any of that either | Clicking the lose text or scoreboard, once cut off (13+ losses, Start over disabled) AND "wise guy" is unlocked |
| Tried to click on a disabled button like a complete idiot | Clicking the disabled (cut-off) Start over button. The button is "fake disabled" (class + `aria-disabled`) so the click can be detected |
| Just stop looking at the frog, it's not that hard | 10 seconds after "can't have any of that either" is first unlocked (cancelled if achievements are reset in between) |

- **"Can't have any of that either":** when both conditions hold (and the lose screen is showing),
  hovering the "You looked at the frog, you lose." text or the scoreboard shows a pointer (clickable)
  cursor. Clicking either fades **both** out over ~1.5s. They come back after Reset scores or
  Reset achievements.
- If the player already has that achievement and is still cut off (e.g. after a page reload), clicking
  Play shows the lose screen with the text and scoreboard **already hidden** (instantly, no fade).

- A **Reset achievements** button sits below Reset scores (bottom-right). It clears all
  achievements, then immediately grants "You've won nothing anyway".

- Each unlocks **once ever**, saved in `localStorage` (separately from scores). Resetting scores
  does not clear achievements.
- To see them again, use the Reset achievements button.

## Styling ideas (keep simple)
- Everything centred on the page, readable font, large friendly buttons.

## Open questions
- None currently. Waiting for the go-ahead to build.

## Status
- [x] Plan drafted
- [x] Plan approved
- [x] Build (index.html, style.css, script.js)
