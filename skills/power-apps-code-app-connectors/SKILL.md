---
name: power-apps-code-app-connectors
description: Add a standard connector (Office 365 Outlook, Microsoft Teams, SharePoint and the like) to a Power Apps code app (React/Vite, npm Power Apps CLI), call it from the app's code, and test it locally against real connections before deploying. Use when a code app needs data from mail, Teams or another connector; when `pa app add data-source` leaves generated files the app doesn't use; when a connector call fails, hangs or returns HTTP 429, a file write fails with an atob/Latin1 error, a file download or PDF conversion comes back as "invalid response", the app should make Word, Excel or PowerPoint files, or a new Dataverse row has no ID; when local play (`pa app run`) won't start or load; when a Copilot Studio agent can't reach mail or Teams and the app should fetch the data itself; when the app (or a flow built as code beside it) should run an AI Builder prompt; when such a flow must be associated with an app for licensing; when a view is missing Dataverse rows (the 500-row page); or when an app stores data in SharePoint lists (locking them, finding a site). Not for canvas apps or deploying (see power-apps-code-app-deploy).
---

# Connectors in a Power Apps code app

Checked with `@microsoft/power-apps-cli` 1.5.0, 2026-12-12; SDK, AI prompt and flow notes 2026-12-14; file bodies 2026-12-18; new rows and refusals 2026-12-21; binary uploads and downloads, Office files 2026-12-28 (SDK 1.7.0); live flow edits 2026-12-29.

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
- **Uploading a file needs 1.x** (checked 2026-12-28). 0.5.x
  JSON-stringifies every request body, so a binary body arrives as a
  quoted string. 1.x base64-decodes a `format: binary` body parameter and
  sends it as `application/octet-stream` (section 2b). Upgrading TaskJoy
  from 0.5.2 to 1.7.0 also meant a cast in app-gen-sdk's
  `new AppGenDataClient() as unknown as DataClientWithoutExecute`.
- 1.7 adds `@microsoft/power-apps/copilot`: `isCopilotEnabled()`,
  `sendPromptToCopilot(text, {autoSubmit})` opens the Microsoft 365
  Copilot pane beside the app with the prompt. The answer doesn't come
  back to the app, it needs a Copilot license, and it isn't documented
  for code apps on Microsoft Learn (2026-12-28). To make the app *do*
  the work, build it in the app instead (section 2c).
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

## 2b. Writing a file: the body is base64 (checked 2026-12-18, SDK 1.6.1)

For a body parameter the connector marks as binary (OneDrive
`CreateFile`/`UpdateFile` `body`, SharePoint "Create file" and the
like), the SDK base64-decodes the string you pass before sending it. Pass
plain text and the call fails with "Failed to execute 'atob'... characters
outside of the Latin1 range" on any curly quote or dash. Plain ASCII
fails too, or is written garbled. Encode the text's UTF-8 bytes:

```ts
function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
await call('onedriveforbusiness', 'UpdateFile', { id, body: toBase64(json) });
```

Reading is the other way round: `GetFileContentByPath` can come back as
`{ $content: <base64> }`, as raw text or as already-parsed JSON. Handle all
three.

**An operation that returns a file** (OneDrive `ConvertFile` to PDF,
file content and the like, checked 2026-12-28, SDK 1.7.0): the SDK picks
how to read the answer from its content type. `application/octet-stream`
comes back as a `Uint8Array`; JSON is parsed. Anything else (such as
`application/pdf`) is turned into a binary string (one character per
byte) and then, **if the operation has a `responseInfo` for that status
in `dataSourcesInfo`, JSON-parsed**, which fails as an "invalid response".
Delete that operation's `responseInfo` in the merged `dataSourcesInfo.ts`
(note the hand edit in `CLAUDE.md`), then turn the string back into
bytes: `Uint8Array.from(text, (c) => c.charCodeAt(0) & 0xff)`. Check the
first bytes (`%PDF`) before saving.

## 2c. Making Word, Excel and PowerPoint files (checked 2026-12-28)

No connector writes an Office document from text, so build the file in
the browser and upload it with OneDrive `CreateFile` (section 2b; the
OneDrive for Business connector is standard). In TaskJoy:

- `docx` for Word and `pptxgenjs` for PowerPoint; both run in the
  browser and work with static imports. Together they added about 186 KB
  gzipped.
- Excel: write the SpreadsheetML parts yourself and zip them with
  `jszip` (about 40 lines). Numbers, `$1,200.50`, `12%` and `=SUM(...)`
  formulas become real cells; set `fullCalcOnLoad` so formulas compute
  when opened. Large Excel libraries weren't needed.
- Have the AI write plain markdown-like text (headings, bullets,
  `| a | b |` tables) and turn that into the file in code. The model
  writes it reliably, and it can't produce a broken file.
- Check output without Office: build a sample with
  `node --experimental-strip-types` and preview it with
  `qlmanage -t -s 900 -o <dir> file.docx` on a Mac. Quick Look doesn't
  calculate formulas, so a formula cell looks blank there.
- `CreateFile` returns the file's `Id` and `Path` but no web link. A
  sharing link would share the file; open OneDrive instead. `DeleteFile`
  with that `Id` is a working Undo (the file goes to the recycle bin), and
  `ConvertFile(id, 'PDF')` makes a PDF copy (see 2b for reading it).
- `CreateFile` on a name that exists may replace it: check with
  `GetFileMetadataByPath` and pick "Name (2)" first.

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

## 3b. SharePoint lists as the app's database (checked 2026-12-21)

**Lists take the site's permissions.** Anyone who can edit the site,
which includes every member of a team's site, can change the app's rows
straight in SharePoint. Hiding buttons in the app isn't security. If some
people should only view, lock the lists when the app sets the site up.
Changing permissions on a real site needs the owner's OK.

With SharePoint's "Send an HTTP request" (`HttpRequest`), as a site
owner, for each list:

1. `POST _api/web/lists(guid'<id>')/breakroleinheritance(copyRoleAssignments=true,clearSubscopes=true)`
2. Read `.../roleassignments?$expand=Member,RoleDefinitionBindings`. Skip
   Full Control (`RoleTypeKind` 5). For Contribute (3), Design (4), Edit
   (6), or a custom level (0) that can add or edit items: add Read
   **first**, then remove that level, so nobody is briefly locked out:
   `.../roleassignments/addroleassignment(principalid=<p>,roledefid=<r>)`,
   then `removeroleassignment(...)`. Get role IDs from
   `_api/web/roledefinitions/getbytype(<kind>)`.
3. Leave lists that are already locked alone. Redoing step 2 on them
   demotes the people given edit since. Give a list added later the same
   editors.
4. Undo is `.../resetroleinheritance`.

- What the person may do comes from each list's
  `EffectiveBasePermissions.Low`, not the site's: add items `1<<1`, edit
  items `1<<2`, manage lists `1<<11`, manage permissions `1<<25`.
  `HasUniqueRoleAssignments` says whether a list is locked.
- Check every write that runs by itself (logging, syncing), not only the
  buttons: for a view-only person it now fails.
- A flow that writes to the lists needs its connection's account to keep
  edit.

**Finding a site without hardcoding the tenant:**

- Tenant address: `MyProfile_V2` (Office 365 Users) with
  `$select=mySite`, then drop `-my` from the host.
- A team's site: search the tenant root for
  `contentclass:STS_Site GroupId:<team id>`, several IDs joined with `OR`
  in one call. Team IDs come from the Teams connector.
- Search shows only what the person can open, but not what they can
  change: check each site's permissions. It can also miss new lists, so
  don't use it to tell whether a site is set up.
- Checking a site took about 0.1 s from a browser and much longer through
  the connector. Run several at once and show each answer as it arrives.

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

- **Dataverse lists stop at 500 rows, silently** (SDK 1.6, 2026-12-21).
  `getAll()` / `retrieveMultipleRecordsAsync` sends
  `Prefer: odata.maxpagesize=500` and returns only that first page, with
  no warning and no next-page token from the generated service. In
  TaskJoy, 824 agent-log rows sorted first and pushed every finished task
  out, so the Done view was empty. Pass `maxPageSize` (up to 5000, the
  Dataverse maximum); app-gen-sdk's `IOperationOptions` type leaves it
  out, but the options reach the SDK unchanged, so cast:
  `getAll({ filter, orderBy, maxPageSize: 5000 } as IOperationOptions)`.
  Load high-volume rows (logs, runs) with their own query and filter them
  out of the main one. To check counts, run the same filter from a page on
  the org URL: `fetch('/api/data/v9.2/<entityset>?$filter=...', {headers:
  {Prefer: 'odata.maxpagesize=5000'}})`.

- **A new Dataverse row can come back without its ID** (Dataverse
  connector `CreateRecord`, 2026-12-21). The call succeeds without
  returning the row, so nothing looks wrong until a later save has no row to update, or
  Undo reports success and removes nothing. Pass
  `prefer: 'return=representation'` and `accept: 'application/json'`, and
  if the ID is still missing, look the row up by a unique column. Never
  skip blank IDs quietly in an undo. Check it in the table, not by the
  app's message.
- **The first load can time out behind the "Allow" box.** On first open,
  or after a new connector, the app starts loading while the person is
  still reading the permission box, and the calls hit their time limit.
  Retry the first load once after a timeout.
- **A write can land while its answer is lost.** The first OneDrive
  upload after Allow failed with "The request was not sent or there was
  no response from the server", status 0, yet the file was saved
  (2026-12-28). After a failed write, look for what it would have made
  (here `GetFileMetadataByPath`) before reporting a failure or retrying,
  or a retry makes a duplicate.

## 4b. Run an AI Builder prompt from the app (checked 2026-12-14)

The SDK's own Dataverse client (0.5.x) has no Predict call, and the
Dataverse connector's "Run a prompt" action isn't offered to code apps.
What works: add the Microsoft Dataverse connector
(`shared_commondataserviceforapps`) as in section 1, then call the bound
Predict action on the prompt's `msdyn_aimodels` row:

```ts
await getClient(allDataSources).executeAsync({ connectorOperation: {
  tableName: 'commondataserviceforapps',
  operationName: 'PerformBoundActionWithOrganization',
  parameters: {
    organization: 'current',
    entityName: 'msdyn_aimodels',
    actionName: 'Microsoft.Dynamics.CRM.Predict',
    recordId: modelId,
    item: { version: '2.0', source: '{"consumptionSource":"PowerApps"}',
      requestv2: { '@odata.type': 'Microsoft.Dynamics.CRM.expando',
        inputName1: '...', inputName2: '...' } },
  },
}});
// answer: data.responsev2.predictionOutput.text (also costAsAiBuilderCredits)
```

- Plain `PerformBoundAction` fails with "Invalid organization URL
  'null'"; a bare `Predict` action name fails with "Resource not found for
  the segment".
- Find `modelId` once with `ListRecords` on `msdyn_aimodels` filtered by
  `msdyn_name`, and cache it.
- Each person needs the prompt shared with them, and the environment
  needs AI Builder credits.
- **For an agent-like prompt that returns JSON:** give what the person
  typed its own prompt input, separate from the JSON context. With both in
  one input, models treated "From now on…" as an instruction planted in
  data and refused. Put the answer format at the end of the prompt, just
  before the inputs. Test each prompt change several times per case:
  refusals came and went between identical runs.
- **A refusal can arrive inside valid JSON**, for example
  `{"reply":"Sorry, I can't respond to that request"}` (2026-12-21), so
  "it parsed" doesn't mean "it answered". Check for the fields the prompt
  must return, ask once more, then show an error or hand it to a person.
  Never fill missing fields with defaults: an automation then acts on "no
  answer" as if it were the answer. The same goes for flows.
- **Picture inputs** (checked 2026-12-29): a prompt input of type
  `document` takes `{'@odata.type': 'Microsoft.Dynamics.CRM.expando',
  base64Encoded: '<base64>'}`, the base64 alone with no `data:` prefix or
  MIME type. It can't be left empty, so when a picture is optional send a
  1×1 blank PNG and tell the prompt to ignore a blank picture.
- **A published prompt can't be edited** (checked 2026-12-29): PATCH on
  its published configuration, even just the name, returns 400. To change
  the prompt text or model, make a new prompt, test it, delete the old
  one, then rename the new `msdyn_aimodels` row (`msdyn_name`, which
  does accept a PATCH) to the standard name the app or flow looks up.

## 4c. A cloud flow built as code next to the app

When a flow's JSON is generated by a script and imported with
`pac solution import` (checked 2026-12-14):

- **Action names must be unique across the whole flow**, inside
  conditions and scopes too. Two `Terminate` steps both named `Stop` in
  different branches failed the import with "An item with the same key
  has already been added".
- **Polling triggers need `recurrence`** in the trigger, even ones with
  push notifications (Outlook "When an email is flagged"). Without it
  the import succeeds but the flow can't be turned on.
- **Current user in Dataverse:** "Perform an unbound action" can't run
  `WhoAmI` (it's a function). Use "List rows" on `systemusers` with
  FetchXML: `<fetch top="1"><entity name="systemuser"><attribute name="systemuserid" /><filter><condition attribute="systemuserid" operator="eq-userid" /></filter></entity></fetch>`.
- **"Run a prompt" (`aibuilderpredict_customprompt`) needs the prompt's
  ID written in**, or from an environment variable. An ID from an earlier
  step fails with "missing required property 'item'", because the
  designer reads the prompt's inputs to check the flattened
  `item/requestv2/<input>` parameters. A prompt in the same solution keeps
  its ID when imported elsewhere.
- **There is no `createObject()` expression** (checked 2026-12-29). A flow
  using it imports and saves, then the action fails at run time with
  InvalidTemplate. Build a JSON object as a Compose action's inputs and
  pass `string(outputs('<compose>'))` (or the object itself) on.
- **A "Do until" loop always runs its body once** before it checks the
  condition (`Until` in the JSON), so a flow that resumes with nothing
  left to do still goes through it. Handle "nothing left" inside the body
  and end cleanly, or the finished run fails on a step that doesn't exist
  (checked 2026-12-30).
- **When a person can stop a run from the app, don't let the flow save
  over it.** Leave the status column out of the flow's progress saves.
  Read it fresh at the start, before each step, after any slow action
  (an AI prompt) and before the last save, and do nothing more once it
  says stopped. Let the action after each read also run when the read
  failed, or the row can stay on "running". The app reads the row fresh
  before it saves, too (checked 2026-12-30).
- "Add a new row" must set every required column, even in a branch that
  only runs on failure.
- Import, then turn the flow on (Web API PATCH `workflows(<id>)` with
  `statecode 1, statuscode 2`): the error from turning it on names the
  failing action, which the import alone doesn't.
- **Changing a live flow without `pac`** (checked 2026-12-29): read
  `workflows(<id>)?$select=clientdata`, change the parsed JSON, and PATCH
  `clientdata` back. First check the live copy still matches what your
  script built last time, so designer edits aren't lost, and keep the old
  text to roll back. An "on" flow is checked at once. An expression
  Power Automate can't parse (one stray `)`) is refused with
  `TemplateValidationError` and the flow stays as it was. Before you send
  it, count `(` and `)` in every `@` expression with quoted strings
  removed; a test that only matches text won't catch it.
- **Checking a flow without touching the live one:** POST a copy as a new
  `workflows` row (`category 5, type 1, primaryentity "none"`, a name
  marked temporary, the new `clientdata`), turn it on, read `statecode`
  back, then turn it off and DELETE it. Don't do this with a flow that a
  Dataverse row or an email triggers: the copy would act on real rows too.
  Patch that one in place instead.
- **Associating the flow with an app** (checked 2026-12-18): a
  scheduled or automated flow counts under a Power Apps Premium license
  only once it's associated with an app (flow details > Associated
  apps > Add association). That panel lists only apps that share a data
  source with the flow, and a code app reading Dataverse never shows
  up. Add a small model-driven app over the same tables to the solution
  and associate the flows with it. Create it with the Web API (POST
  `sitemaps`, then `appmodules` with header
  `MSCRM.SolutionUniqueName`; `AddAppComponents`; `PublishXml`). The
  `appmodules` POST returns "Does Not Exist" when asked to return the
  record, because the new app isn't published yet; it was created
  anyway. To keep it as code, export a temporary solution holding only
  the app, then copy `AppModules/` and `AppModuleSiteMaps/`. That export
  lists the app's tables only as `schemaName="entity"`, so write the
  table names in by hand. Associations survive re-importing the
  solution. Example: `western-us-brands/lead-tracker/solution`.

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
