---
name: power-apps-code-app-connectors
description: Add a standard connector (Office 365 Outlook, Microsoft Teams, SharePoint and the like) to a Power Apps code app (the React/Vite apps built with the npm Power Apps CLI), call it from the app's code, and test it locally against real connections before deploying. Use when a code app needs data from mail, Teams or another connector; when `pa app add data-source` leaves generated files the app doesn't use; when a connector call fails, hangs or returns HTTP 429; when local play (`pa app run`) won't start or load; or when a Copilot Studio agent can't reach mail or Teams and the app should fetch the data itself. Not for canvas apps, cloud flows or deploying (see power-apps-code-app-deploy).
---

# Connectors in a Power Apps code app

Checked with `@microsoft/power-apps-cli` 1.5.0, 2026-12-12; SDK notes 2026-12-14.

## 0. Should the app call the connector, or an agent?

If a feature needs "find the emails or Teams messages about X", have the
app search with the signed-in person's own connections and hand a Copilot
agent only the matches to read. An agent reading pasted messages needs no
tools, so any agent works.

Don't rely on an agent's own mail or Teams tools for search:

- Admins can switch off the Microsoft 365 MCP servers (Mail, Teams) that
  give agents real search.
- The standard Microsoft Teams connector has no action that searches
  messages by keyword, only the "When keywords are mentioned" trigger
  ([connector reference](https://learn.microsoft.com/en-us/connectors/teams/)).
  An agent given about 30 standard Teams list actions opened chats one by
  one and missed a known one.

## 1. Add it with the CLI

1. Find the person's connection: `npx @microsoft/power-apps-cli connection list --json`
   returns `{ success, items }`; each item's `name` is the connection ID.
   No connection yet: make one at make.powerapps.com → Connections.
2. Add it as an action data source:
   `npx @microsoft/power-apps-cli app add data-source --connector shared_<name> --connection-id <id> --as action --non-interactive`
   (`shared_office365`, `shared_teams`, ...).
3. Look at what it wrote (`git status`):
   - a connection reference in `power.config.json`: keep it;
   - the connector's schema and a `dataSourcesInfo.ts` under a new
     `.power/schemas/` folder;
   - generated services and models under `src/generated`, plus an
     `index.ts`.

   If the app has its own data layer, the CLI may also rewrite generated
   files under new names the app doesn't import. Keep what the app
   imports: move the schema next to the app's other connector schemas,
   merge the new `dataSourcesInfo` entries into the list the app already
   uses, restore or delete the rest. Write down what you did in the repo's
   `CLAUDE.md`, so the next person knows these files were hand-merged.

Each connector adds its whole operation list to `dataSourcesInfo`, which
ships in the bundle (about 60 KB of JSON each for Outlook and Teams).

## 1b. SDK version (`@microsoft/power-apps`, checked 2026-12-14)

- **A site or other dataset chosen at run time needs 1.6 or later.**
  SharePoint calls take the site as `dataset` (as do SQL and Excel).
  0.5.x drops a `dataset` passed on the call and uses the one fixed in
  `power.config.json`; with none fixed, every call returns 404 with
  `.../datasets//...` in the URL. 1.6 uses the one passed on the call,
  so one build can read whichever site the person types in. Apps whose
  connectors take no dataset (Outlook, Teams, Copilot Studio, the app's
  own Dataverse) work the same on either version.
- 1.x has no `initialize()` from `@microsoft/power-apps/app`; the runtime
  starts itself. 0.5.x needs `await initialize()` before the first call,
  or calls fail with "PowerDataRuntime is not initialized". Upgrading an
  app from 0.5.x: remove those calls, or the build fails.
- After a push, an open play page keeps the old build ("You're using an
  old version of this app"); click Refresh before testing.

## 2. One data-source list

The SDK keeps the data sources from the first `getClient` call for the
rest of the session. Merge every source (Dataverse tables and connectors)
into one list and pass that same list to every `getClient` call. If you
don't, a later call fails with `Data source not found: <name>`.

```ts
import { getClient } from '@microsoft/power-apps/data';

const result = await getClient(allDataSources).executeAsync({
  connectorOperation: {
    tableName: 'teams',            // the key in dataSourcesInfo
    operationName: 'HttpRequest',  // the operation ID from the connector reference
    parameters: { Uri: url, Method: 'GET' }, // swagger names, header parameters too
  },
});
if (!result.success) { /* result.error says why */ }
```

`result.data` can be the parsed body, a JSON string or a wrapper with a
`body`: unwrap it defensively.

## 3. Microsoft Graph through "Send an HTTP request"

Both connectors can call Graph as the signed-in person, but only some URLs:

- **Office 365 Outlook**, "Send an HTTP request" (`HttpRequest`): first
  segment `/me` or `/users/<id>`
  ([reference](https://learn.microsoft.com/en-us/connectors/office365/)).
  Mailbox search:
  `/me/messages?$search="word1 OR word2"&$top=40&$select=id,subject,from,receivedDateTime,bodyPreview,webLink`.
  Filter by date in code rather than in the query.
- **Microsoft Teams**, "Send a Microsoft Graph HTTP request"
  (`HttpRequest`): first segment `/teams`, `/me` or `/users`, second
  segment from a fixed list (`channels`, `chats`, `messages`, ...). So
  read a chat as `/me/chats/{id}/messages`, not `/chats/{id}/messages`, and
  get joined teams from the "List joined teams" action (`GetAllTeams`),
  since `joinedTeams` isn't on that list.
  - Recent chats: `/me/chats?$expand=members,lastMessagePreview&$orderby=lastMessagePreview/createdDateTime%20desc&$top=50`
  - A chat's recent messages: `/me/chats/{id}/messages?$top=50&$orderby=lastModifiedDateTime%20desc&$filter=lastModifiedDateTime%20gt%20<ISO date>`
  - Channel posts and replies: `/teams/{id}/channels/{cid}/messages?$top=50&$expand=replies`

Encode spaces in the URI (`%20`). For a read-only feature, send GET only.
Teams message bodies are HTML: strip tags before matching words.

To leave the signed-in person out of chat names, compare each member's
`userId` with the app user's `objectId` (from `getContext()`). Names
alone are unreliable: Teams often shows "Last, First M" where the app has
"First Last".

## 4. Limits

- **Teams throttles each connection.** A scan sending about 130 calls a
  minute got HTTP 429 for part of them (2026-12-12); pacing at 80 a minute
  got none over about 120 calls. Keep a rolling one-minute budget per
  connector, wait and retry on 429, and tell the user what still couldn't
  be read instead of dropping it silently.
- **Time-limit every call** (45 seconds works). Outside the Power Apps
  host, for example plain Vite in a browser, `executeAsync` never settles.
- A scan of about 100 chats plus channels takes a minute or two at that
  pace. Let the person keep working while it runs.

## 5. Test locally against real connections (Mac)

1. `pa app run` starts the dev server itself, with Bun when the project
   has a `bun.lock`. If that runner isn't installed it exits with code 127.
   Instead, start the dev server yourself (for example Vite on 5173), then
   run only the config server in the background:
   `npx @microsoft/power-apps-cli app run --config-only --port 8080 --local-app-url http://localhost:5173/`
   It prints a play link:
   `https://apps.powerapps.com/play/e/<env>/app/local?_localAppUrl=...&_localConnectionUrl=...`
2. Open it in Chrome (Claude in Chrome). The Claude desktop app's built-in
   browser pane can't load it: it blocks the player loading localhost, and
   Power Apps rejects `127.0.0.1` ("appUrl is not a valid URL").
3. Chrome holds the page at "Fetching your app…" until the person allows
   **Local network access** for apps.powerapps.com: a prompt by the address
   bar, or the site icon → Local network access → Allow. A new connector
   then asks them to Allow it. Both clicks are theirs.
4. To test without writing real data, point the app's index route at a
   temporary page holding in-memory sample rows. Restore the route and
   delete the page before committing.
5. The app runs in a cross-origin frame: its console can't be read from
   the play page. The play page's network log can be read, and it lists
   each connector call (`.../apis/<connector>/connections/<id>/httprequest`)
   with its status. That's where 429s show up.

What a real-connection test shows is the person's own mail and chats:
describe results in counts and outcomes, never copy them into a repo, PR
or commit message.

## 6. After deploy

A deploy that adds a connection reference makes the app ask each user once
to allow the connector the next time it opens. Tell the person to expect
it.
