// Width check for a code app at phone size (2026-12-29).
// Paste into the browser pane's javascript_tool with the viewport at the
// `resize_window` mobile preset and the app running with sample rows that
// hold a long URL and an unbroken ID. Then run, for example:
//   const r = []; for (const p of ['/', '/agents/workflows']) r.push(await window.__audit(p)); JSON.stringify(r)
// A path is reached with pushState, so it works from a preview entry page
// (zz-preview.html) whose URL matches no route.
// Reports, per path: the page's width, any element sticking out past the
// screen (outermost only), and any box that scrolls sideways inside
// (a chat's overflow-y-auto scrolls sideways too). Nav bars, tab strips and
// headers are skipped: they scroll sideways on purpose. Truncated and
// line-clamped text is listed under `clipped`, which is usually fine.
window.__audit = async (path, wait = 1500) => {
  history.pushState({}, '', path);
  dispatchEvent(new PopStateEvent('popstate'));
  await new Promise((resolve) => setTimeout(resolve, wait));
  const width = document.documentElement.clientWidth;
  const found = [];
  const clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('nav, [role=tablist], header')) continue;
    const box = el.getBoundingClientRect();
    if (!box.width) continue;
    const overflowX = getComputedStyle(el).overflowX;
    const scrolls = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1 && ['auto', 'scroll', 'hidden'].includes(overflowX);
    const parent = el.parentElement?.getBoundingClientRect();
    const past = box.right > width + 1 && !(parent && parent.right > width + 1);
    if (!scrolls && !past) continue;
    const cls = String(el.className?.baseVal ?? el.className ?? '');
    const entry = { why: scrolls ? `scrolls ${el.scrollWidth}>${el.clientWidth} (${overflowX})` : `past the edge at ${Math.round(box.right)}`, tag: el.tagName, cls: cls.slice(0, 110), text: (el.textContent || '').slice(0, 50) };
    (/truncate|line-clamp|sr-only/.test(cls) ? clipped : found).push(entry);
  }
  return { path, pageWidth: document.documentElement.scrollWidth, screen: width, found: found.slice(0, 10), clipped: clipped.length };
};
'audit ready';
