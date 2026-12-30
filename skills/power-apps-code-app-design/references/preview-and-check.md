# Previewing and checking a code app's UI

A code app's real page needs the Power Apps player and its connections.
For looking at layout, render it locally instead.

## One component

1. Create a temporary `zz-preview.html` at the app root and
   `src/zz-preview/main.tsx` that imports `@/index.css` and the component
   with sample props.
2. Run `npx vite --port 5199` (in the background) and open
   `http://localhost:5199/zz-preview.html` in the browser pane.
3. Screenshot at 375, 1024 and 1440 wide, light and night, hover states
   included.
4. Delete both files and stop Vite before committing.

## The whole app, every route

Render the real `App` from `zz-preview/main.tsx`, with its data in place
before it mounts so no connector is called.

- **Data through React Query:** set
  `queryClient.setDefaultOptions({ queries: { staleTime: Infinity, retry:
  false, refetchOnWindowFocus: false } })`, then `setQueryData` for every
  query key the pages read (rows, saved chats, user, anything a page
  header reads). Give each the full shape its code expects: a missing
  field throws in that component and the error boundary hides the page.
- **Data through hooks or services:** alias those modules to made-up
  stand-ins in a preview-only Vite config (`resolve.alias` with an
  exact-match regex before `@`). Faking the generated connector services
  (`(\.\.|@)/generated/services/<Name>`) rather than the app's own data
  module keeps the real code running.
- **Routes:** the preview page's URL matches no route, so reach each one
  with `history.pushState({}, '', path)` and
  `dispatchEvent(new PopStateEvent('popstate'))`. `overflow-audit.js`
  does this for you.
- **Sample data that finds problems:** include a long URL, an unbroken ID,
  a long email address and long titles. With tidy sample data nothing
  overflows.

## Phone width and sideways scrolling

- Use the browser pane's `resize_window` mobile preset (375x812), or
  Chrome's device emulation over DevTools
  (`Emulation.setDeviceMetricsOverride` with `mobile: true`). Headless
  Chrome's `--screenshot` won't render narrower than about 500px, so its
  "375" shot is a cut-off wider page.
- Paste `scripts/overflow-audit.js` into `javascript_tool`, then run
  `window.__audit(path)` for every route. It reports the page's width,
  anything past the screen edge, and boxes that scroll sideways inside.
  `document.documentElement.scrollWidth` alone misses those: a chat's
  `overflow-y-auto` also scrolls sideways. Nav bars and tab strips that
  scroll on purpose are skipped; truncated text is counted separately.
- After a fix, run it again on every route, open the dialogs, and recheck
  at 1280px that wide layouts didn't change.
- Reset the viewport (`resize_window` preset desktop) when done.

## Gotchas

- To start Vite with `preview_start` from a worktree session, put the
  entry in that worktree's own `.claude/launch.json` (the tool reads it
  there), and delete it afterward.
- When the browser pane is hidden (`tabs_context` says so), motion
  animations don't run, so screenshots come out faded or half-moved. Pin
  the final state with a temporary style first:
  `main *, [role=dialog] * { opacity: 1 !important; transform: none
  !important; }`.
- Testing against real connections (connector calls, agents) needs the
  Power Apps player: see `power-apps-code-app-connectors`.
