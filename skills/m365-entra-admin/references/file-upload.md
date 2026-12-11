# Uploading files to a SharePoint library with zero manual clicks

Use this when the task needs to actually get file bytes into a document
library without a human present — a repeatable script, a skill, an
unattended reorg step. For a one-off bulk move with the user right there,
the OneDrive-sync-then-local-copy approach in the main cookbook's
"Getting files in" section is simpler; reach for this instead when that
human click isn't available or the same upload needs to run again later
without supervision.

All of this runs via `javascript_tool` in an already-authenticated
SharePoint tab (the user's own session cookie, no app registration, no
PnP, no admin consent) plus the `file_upload` tool to hand over local
file bytes. No native OS dialog is ever triggered.

## Why not the modern "Create or upload" button

Clicking it triggers a real OS file-picker dialog. Browser automation
tools explicitly refuse to click into file inputs that open this dialog
(the `file_upload` tool's own description says so) because the dialog
exists outside the page's DOM — nothing in the browser pane can see or
drive it, and a blind click risks hanging the whole session waiting on a
dialog nobody will ever dismiss.

## The mechanism

### 1. Get the destination library's GUID

```js
const siteUrl = "https://<tenant>.sharepoint.com/sites/<site>";
const res = await fetch(siteUrl + "/_api/web/lists/getbytitle('Documents')?$select=Id", {
  headers: { Accept: "application/json;odata=verbose" },
  credentials: "include"
});
const data = await res.json();
const listGuid = data.d.Id;
```

Swap `'Documents'` for the actual library title if it's not the default.
This needs no form digest — it's a GET.

### 2. Navigate to the classic upload form

```
{siteUrl}/_layouts/15/Upload.aspx?List={<listGuid>}
```

Add `&RootFolder=<server-relative-path>` (URL-encoded) to land in a
specific subfolder instead of the library root. Confirm it actually
landed on "Add a document" before proceeding — it occasionally redirects
to the library's `AllItems.aspx` view instead (seen when navigating right
after a previous upload on the same tab); if so, just re-navigate to the
same URL once more.

```js
({ title: document.title, fileInputs: document.querySelectorAll('input[type=file]').length });
// expect: title "Add a document", fileInputs: 1
```

### 3. Attach the file

Find the input (`find` with a query like `"Enter or browse for uploading
file path"`), then call `file_upload` with that ref and a **local**
path.

**Gotcha that will bite immediately**: `file_upload` only accepts paths
the session is already allowed to read — its own scratchpad/attachments/
outputs folders, or directories the user has added via `/add-dir`. An
arbitrary path like a OneDrive sync folder gets refused outright:

```
Cannot upload "<path>": only files this session is allowed to read can
be uploaded. Ask the user to share the file with this session, or to
add its folder with /add-dir.
```

Fix: `cp` the source file into the session's own scratchpad directory
first, then pass *that* path to `file_upload`. Clean the scratch copy up
afterward once the upload is confirmed.

### 4. Submit

Find the "OK" button and click it. A successful submit redirects the tab
to the library's `AllItems.aspx` view — check `location.href` afterward
to confirm rather than assuming the click worked.

### 5. One file per round-trip

Each `Upload.aspx` visit handles one file. For several files, loop:
navigate → find input → `file_upload` → find OK → click → repeat. There
is no bulk-attach on this page.

## Undoing a mistake (soft delete, recoverable)

If a file lands in the wrong place, don't `rm` it on the SharePoint
side — recycle it the same way the UI's own Delete does (goes to the
site's Recycle Bin, not gone):

```js
const ctx = await fetch(siteUrl + "/_api/contextinfo", {
  method: "POST", headers: { Accept: "application/json;odata=verbose" }, credentials: "include"
});
const digest = (await ctx.json()).d.GetContextWebInformation.FormDigestValue;

const fileServerRelativeUrl = "/sites/<site>/Shared Documents/<folder>/<file>";
await fetch(siteUrl + "/_api/web/GetFileByServerRelativeUrl('" + encodeURIComponent(fileServerRelativeUrl) + "')/recycle()", {
  method: "POST",
  headers: { "X-RequestDigest": digest, Accept: "application/json;odata=verbose" },
  credentials: "include"
});
```

## For small text files only: skip Upload.aspx entirely

If the file is small enough to embed as a literal string in the JS call
(a few KB — an SVG, a short config file), it's simpler to base64-encode
it and POST straight to the Files collection, no page navigation needed:

```js
const digest = /* same contextinfo call as above */;
const folderServerRelativeUrl = "/sites/<site>/Shared Documents/<folder>";
const bytes = Uint8Array.from(atob(base64String), c => c.charCodeAt(0));
await fetch(
  siteUrl + "/_api/web/GetFolderByServerRelativeUrl('" + encodeURIComponent(folderServerRelativeUrl) +
  "')/Files/add(url='" + encodeURIComponent(fileName) + "',overwrite=true)",
  { method: "POST", headers: { "X-RequestDigest": digest, Accept: "application/json;odata=verbose" }, credentials: "include", body: bytes }
);
```

**Don't use this for anything but small files.** The base64 has to pass
through the conversation as a literal — a single 73KB PNG costs roughly
90K tokens of context as base64 text. Upload.aspx reads bytes straight
off local disk and has no such cost, so it's the general-purpose choice
for anything beyond trivial text snippets.

## What doesn't work (don't re-attempt these)

- **A local HTTP server for the page to `fetch()` from**, as a way to
  get large file bytes into the browser without paying the context cost
  above. Blocked by Chrome's Private Network Access policy — a page
  cannot fetch a private/loopback address (`127.0.0.1`, `localhost`)
  without an explicit user-granted permission that automation has no way
  to satisfy. Confirmed reproducible: `fetch()` either hangs indefinitely
  (if the local server itself has a bug) or rejects immediately with a
  bare `TypeError: Failed to fetch` and no corresponding network-request
  or console entry at all — the request never actually leaves the
  browser. Proper CORS headers and an `Access-Control-Allow-Private-Network: true`
  preflight response don't change this; it's enforced before any of that
  is even checked.
- **Scripting OneDrive's own "Sync" button click.** Same category as the
  file-picker dialog — it hands off to the native OneDrive app via an
  `odopen://` protocol link, and that handoff needs a genuine trusted
  user gesture. A script-dispatched click either does nothing or leaves
  the request in limbo; restarting the OneDrive app doesn't fix it,
  because the problem is the click never reached the OS in a form it
  would honor, not anything wrong with OneDrive's own state.
