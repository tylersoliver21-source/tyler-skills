---
name: power-apps-code-app-design
description: Tyler's UI/UX rules and layout lessons for Power Apps code apps (React, Vite, Tailwind v4, shadcn/ui, motion), whichever business the app is for. Use when building a new code app or screen, restyling one, deciding how saves, undo, AI suggestions, celebrations, toasts or errors appear, when an app looks generic or "made by AI", when something overflows or scrolls sideways on a phone or in the Teams tab, or when previewing and checking a code app's UI before merging. A business's own brand (colors, fonts, logo) lives in that repo's design skill; this skill is everything else. Not for connectors (power-apps-code-app-connectors) or deploying (power-apps-code-app-deploy).
---

# Designing a Power Apps code app

Tyler's code apps run in a browser, in a Teams tab and on his phone. These
rules were learned on his apps from December 2026 on. Most of section 3 is
his own corrections. A business repo's design skill adds its brand (colors,
fonts, mark, words) on top; when the two disagree, the repo skill wins.

When Tyler reacts to a screen, add the rule where it belongs: here if it
would hold for any app, the repo's design skill if it's about that
business's brand. Date it.

## 1. Foundations

- **Tokens only.** Colors come from CSS variables in `index.css` (shadcn
  semantic tokens plus the brand's own), in OKLCH, for light (`:root`)
  and night (`.dark`). Never Tailwind palette classes (`bg-blue-500`) or
  hex in components. A missing color gets a token, in both modes.
- **Red means urgent.** Overdue, high priority, destructive. Red anywhere
  else dilutes it. In charts, red means bad.
- **Contrast:** white text only on a fill that passes WCAG AA. A light
  brand color (a sky blue) is for lines, marks and soft fills, never body
  text or a button fill; darken it for buttons.
- **Fonts are bundled** in the app (`src/assets/fonts/` with the license),
  never loaded from Google Fonts: Power Apps and Teams must work without
  outside font requests. Body text can be the system UI font (Segoe UI
  Variable in Windows and Teams).
- **Numbers:** tabular figures for times, counts and money.
- **Images:** the code app CSP allows `data:` images only. Preview and
  send a redrawn data URL, never a `blob:` URL.

## 2. Layout

- **Header:** sticky, `bg-background/85 backdrop-blur-md`, bottom border.
  Left the mark and app name; middle the sections as underline tabs (the
  underline slides, `layoutId`); right quiet controls only (sync dot,
  refresh, light/night).
- **Sections with subsections:** a few top-level sections, each with a row
  of pill subsections, each subsection a route. Counts are small pills on
  the subsection. No top-bar button for a place that already has a
  section. A pill row below a tall heading sticks under the header
  (`sticky top-16`, same blur). To split a pill row into groups, use a
  thin line `mx-1 h-5 w-px bg-foreground/25` (`bg-border` vanishes on a
  muted row at night).
- **Page heading:** an eyebrow with context, a large title, one plain
  sentence on what the page holds, the main action on the right with its
  shortcut in a `Kbd`. Give the title block `sm:min-w-80` so buttons wrap
  below it instead of squeezing it.
- **Cards:** `rounded-xl border bg-card`, at most `shadow-sm`; hover shows
  a border color, not a lift. Content at most about 1500px wide.
- **Empty and loading:** shadcn `Empty` with an icon, a short title and one
  line on what to do. `Skeleton` shapes for loading lists, not spinners.
- **Forms:** dates use the shadcn Calendar in a Popover, never
  `<input type="date">`. Radix select values are never empty strings.
- **Sizes:** works at 375px (phone and Teams mobile), 1024px and 1440px.
  Nothing works only on hover: a tap does the same.
- **Long words never widen the page** (2026-12-29). A link, email address
  or ID in a chat or card made a whole page scroll sideways on a phone and
  in Teams. In `index.css`:

  ```css
  @layer base {
    body { overflow-wrap: break-word; }
    /* A grid with no columns set grows to its widest word otherwise.
       Any grid-cols-* utility still wins: utilities beat base. */
    .grid { grid-template-columns: minmax(0, 1fr); }
  }
  ```

  Chat bubbles also get `min-w-0 wrap-anywhere`. Text beside an icon in a
  flex row sits in its own `min-w-0` span (a bare text node can't shrink).
  Tab strips that can outgrow a phone get `max-w-full overflow-x-auto`,
  and can drop their icons below `sm`.
- **Sidebar apps on a phone:** below `md`, the sidebar list becomes a
  sideways strip, the page scrolls, and the action bar is `sticky
  bottom-0`. Two content columns start at `xl` (1280px): at 1024px beside
  a 256px sidebar they truncate.

## 3. How it behaves (Tyler's rules)

1. **One button per destination.** Two buttons that open the same thing:
   one goes.
2. **What's used most comes first.** The rest is one click away ("more"),
   and each person can pin their own (pins saved in the browser).
3. **What a person comes back to follows them.** Chats, drafts and history
   are saved in the app's data (Dataverse or lists), so they're there in a
   browser, the Teams tab or another computer. Browser storage is only for
   small view settings. Chats first kept in browser storage had to move.
4. **Show what was saved where it was saved.** A value that saved but
   never showed looked broken. After a save it appears in place, with a
   short confirmation.
5. **Every change has Undo:** a toast with Undo, or Undo on the result
   card. A save that writes files keeps what they held before and writes
   it back on Undo. Anything that can't be undone (sent mail) says so and
   asks first. While mail is sending, warn before the page closes
   (`beforeunload`). Test Undo by checking the data, not the message.
6. **AI suggests; the person keeps.** AI output comes back as suggestion
   rows: dashed border, Keep and ✕ per row, Keep all and Dismiss for the
   group, nothing saved, sent or changed until kept. Exception: a job
   Tyler has switched to automatic runs without Keep, but still shows
   what it did, where, with Undo, and the switch says who turned it on
   and when.
7. **Tyler talks; the AI drafts** (2026-12-14). Input is free-form. The
   AI's result shows read-only with approve and "tell me more"; an
   editable AI draft is never the main path. When unsure, the AI asks.
8. **Errors in plain words,** plus what to do next. The system's message
   goes behind **Details** (a toast `description` cut to 240 characters,
   or a Details toggle).
9. **Toasts:** `<Toaster richColors />`, short, past tense ("Moved to
   Fri, Dec 19."), Undo where possible. Never over a bottom action bar:
   raise them with `offset` and `mobileOffset`.
10. **Labels are verbs** that say what happens ("Draft a nudge", "Plan
    it"). Plain US English.
11. **Pictures in a chat:** paste, drop, or a picture button for phones.
    The picture waits above the box in a chip with ✕ and goes with the
    next message; the sent bubble shows it.
12. **Delight never blocks work** (2026-12-11: congratulations were "very
    in my face"). A celebration is a small tag under the header that fades
    on its own (about 3.6 s, 5.2 s for a milestone), `pointer-events-none`,
    replaced by a newer one instead of stacking, `role="status"`. No
    full-screen overlays, no confetti, nothing with a close button.

## 4. Motion

- `motion/react`, small and purposeful: icons that stir when there's work,
  the active section's icon hopping once, cards settling
  (`layout="position"`). 0.12 to 0.4 s for interface changes; slow 3 to
  6 s loops only for idle decoration.
- Always honor reduced motion: a global `prefers-reduced-motion` block in
  `index.css`, and `useReducedMotion()` for movement driven from code.
- Night mode: a sun/moon toggle in the header, using the `.dark` tokens.
- Single-letter shortcuts for the main actions, shown as `Kbd` hints on
  desktop.

## 5. Not "made by AI"

These make an app look AI-made: the default shadcn theme with its
indigo/purple `--primary` (`oklch(.47 .16 265)`); Inter or Geist as the
only font; centered "Welcome back!" hero text; purple-to-blue gradients,
blobs, glass on every surface, emoji as icons; `rounded-2xl` with a heavy
shadow on every card; icons that decorate without meaning anything; red
for things that aren't urgent.

Instead: the brand's own tokens and type, its motifs, copy that sounds
like the app's own world, and each `lucide-react` icon picked for what it
means.

## 6. Check it

Look at every visible change with sample data before merging, at 375,
1024 and 1440 wide, light and night, and show Tyler a screenshot: he
reacts to what he sees. How to preview without Power Apps, check phone
widths for sideways scrolling, and the gotchas:
`references/preview-and-check.md`. The width audit is
`scripts/overflow-audit.js`.

Look for: contrast, focus rings (`focus-visible:ring-2
focus-visible:ring-ring`), long text that wraps or truncates instead of
overflowing, nothing covering controls, motion that stops under reduced
motion.
