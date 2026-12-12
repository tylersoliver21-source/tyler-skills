---
name: m365-entra-admin
description: Set up or reorganize Microsoft 365 / SharePoint / Entra ID structure — security groups, SharePoint sites with custom URL paths, document libraries with their own permissions, and guest/external sharing — using PnP PowerShell instead of clicking through the admin portals one screen at a time. Use this whenever the user wants to create or change Microsoft 365 groups, SharePoint sites or Teams, permission structures, or access control as an organization grows, even if they only say "SharePoint," "Entra," "Microsoft 365 groups," "permissions," "guest access," or describe wanting different people to see different folders or sites. Once PnP PowerShell is connected for a tenant, prefer it over browser clicking in the SharePoint/Entra admin centers — it is far more reliable, and the same script can be re-run or extended later.
---

# Microsoft 365 / SharePoint / Entra ID administration via PnP PowerShell

## Why this over clicking through the admin centers

Browser-based admin work (SharePoint admin center, Entra admin center) is slow, coordinate-dependent, and genuinely fragile — classic SharePoint pages still throw native JS confirm dialogs that freeze browser automation mid-action, and every repetitive step (add this group to that site, times eleven sites) means re-discovering the same click sequence. PnP PowerShell turns the same work into a handful of cmdlets that run in seconds, don't break when a dialog appears, and can be rerun later (e.g., when the user adds a new site or group next month) instead of re-learned from scratch.

Reach for PnP PowerShell by default for this category of work. Fall back to the browser only for the one-time interactive steps below that genuinely require the user's own hands (sign-in, consent), for something PnP has no cmdlet for, or when PnP genuinely can't connect to this tenant at all (e.g. a Conditional Access policy blocks the PnP/Azure PowerShell app — shows as `AADSTS50105`). That last case is common at larger orgs where the user doesn't control tenant policy themselves — **don't try to work around a Conditional Access block**; tell the user and let them decide. The same block can apply to the Azure CLI (`az login` fails with `AADSTS50105` for "Microsoft Azure CLI"); creating an app registration in the Entra admin center, App registrations → New registration, can still be allowed for the same user. When it does come to that, read `references/browser-fallback.md` before clicking anything — classic SharePoint pages still throw native JS confirm dialogs that freeze browser automation, and that file has the REST-API workaround plus the subsite-creation trick for when tenant-wide site creation is also unavailable.

## In a cloud session (web/phone, no Mac)

PnP PowerShell's `-Interactive` sign-in opens a browser on the machine
running it, and its token cache lives on the Mac, so this skill's PnP
steps don't work in a cloud session. What does work there is the
Microsoft 365 connector from Tyler's claude.ai account: SharePoint and
OneDrive search, read, upload, update, copy, move, rename, create folder
and delete (recycle bin), plus Outlook and Teams. Use it for file work;
leave groups, site creation, permissions and sharing settings for a
session on the Mac and say so. An unattended alternative (an Entra app
with a certificate, stored as a cloud-environment secret) needs a tenant
admin's consent: that's Tyler's or IT's call, never set it up yourself.

## One-time setup (per machine)

Check first — skip anything already present:

```bash
export PATH="$HOME/.local/powershell:$PATH"
which pwsh && pwsh -c "Get-Module -ListAvailable PnP.PowerShell | Select Version"
```

If `pwsh` is missing, install it **without admin rights** — do not suggest Homebrew or any installer requiring sudo unless the user says they have admin rights on this machine:

```bash
mkdir -p ~/.local/powershell && cd ~/.local/powershell
curl -fsSL -o pwsh.tar.gz "$(curl -s https://api.github.com/repos/PowerShell/PowerShell/releases/latest | grep -o '"browser_download_url": *"[^"]*osx-arm64\.tar\.gz"' | cut -d'"' -f4)"
tar -xzf pwsh.tar.gz && rm pwsh.tar.gz && chmod +x pwsh
echo 'export PATH="$HOME/.local/powershell:$PATH"' >> ~/.zshrc
```

(Swap `osx-arm64` for `osx-x64` or `linux-x64` as needed — check `uname -m`.)

Then install the module into the user's own profile (still no admin needed):

```bash
pwsh -c "Set-PSRepository -Name PSGallery -InstallationPolicy Trusted; Install-Module -Name PnP.PowerShell -Scope CurrentUser -Force -AllowClobber"
```

## One-time per-tenant: app registration — this step is the user's, not yours

PnP PowerShell needs an Entra ID app registered in the target tenant before it can authenticate. **Creating that app registration and granting it admin consent are exactly the kind of actions you should never execute on the user's behalf** — they create a new identity with real permissions in the tenant, and only a tenant admin should decide to grant that. Hand the user this exact command to run themselves, in their own terminal, after telling them briefly what it does (creates one small app registration scoped to SharePoint/site management, named whatever they like):

```bash
export PATH="$HOME/.local/powershell:$PATH"
pwsh -c "Import-Module PnP.PowerShell; Register-PnPEntraIDAppForInteractiveLogin -ApplicationName '<a name they will recognize>' -Tenant '<tenant>.onmicrosoft.com'"
```

This opens their browser, they sign in as an admin, and they review and accept the consent prompt themselves. Ask them to confirm it said success, then look up the new app's Client ID yourself (this part only needs reading, not consenting):

```bash
pwsh -c "
Import-Module PnP.PowerShell
Connect-PnPOnline -Url https://<tenant>.sharepoint.com -Interactive
" # will fail with 'specify a valid client id' the first time — expected, see Gotchas
```

Then find the Client ID in Entra admin center → App registrations → All applications (look for the name you gave it), or ask the user to paste it from the terminal output of the register command. Keep it — every later command in this session needs `-ClientId <that-id>`.

### Recovering a forgotten tenant name or Client ID

The app registration above is one-time *per tenant*, which means a later
session (possibly weeks later, possibly a different machine) may need
the same tenant/Client ID again with no record of either in any repo —
by design, these aren't written into skill files since they're
tenant-specific, not reusable. Before asking the user to dig through the
Entra admin center UI, try recovering it yourself:

- **Tenant name**: `grep -i "Register-PnPEntraIDAppForInteractiveLogin" ~/.zsh_history`
  (or `~/.bash_history`) often still has the original registration
  command, `-Tenant` value included, from whenever this was first set up.
- **Client ID**: once you have the tenant name, read it directly via
  Microsoft Graph instead of asking the user to click through the admin
  center — this only needs read access, not consent for anything new:
  ```bash
  pwsh -c "Install-Module -Name Microsoft.Graph.Authentication,Microsoft.Graph.Applications -Scope CurrentUser -Force -AllowClobber"
  pwsh -c "
  Import-Module Microsoft.Graph.Authentication, Microsoft.Graph.Applications
  Connect-MgGraph -Scopes 'Application.Read.All' -TenantId '<tenant>.onmicrosoft.com' -NoWelcome
  Get-MgApplication -Filter \"displayName eq 'PnP PowerShell - <business>'\" | Select-Object DisplayName, AppId
  "
  ```
  This opens one more interactive sign-in (same as any `-Interactive`
  connection) but needs no new admin consent beyond what reading
  `Application.Read.All` already requires — it's a lookup, not a new
  grant. `AppId` in the output is the Client ID every `Connect-PnPOnline`
  call after this needs.

## Everyday connection pattern

Once the app exists and the user has signed in once, the token caches silently — no more prompts for the rest of this session or future ones, as long as it's run as the same OS user on the same machine:

```bash
export PATH="$HOME/.local/powershell:$PATH"
pwsh -c "
Import-Module PnP.PowerShell
Connect-PnPOnline -Url https://<tenant>.sharepoint.com/sites/<site> -Interactive -ClientId <client-id>
# ... do the work ...
"
```

Run this via a normal foreground Bash call when you expect it to need a fresh sign-in (so you can tell the user to watch for a browser window), and in the background once you've confirmed the token is cached and nothing further will prompt. Always use `-Interactive`, never `-DeviceLogin` — see Gotchas below for why.

## Common tasks

Each task below is a real, working pattern. Full copy-pasteable snippets, including how to look up a group's claims-format login name and how to verify permissions afterward, are in `references/cookbook.md` — read it when you're about to do any of these rather than re-deriving the commands from scratch. If PnP can't connect to this tenant at all, every one of these tasks has a REST-API-via-browser equivalent in `references/browser-fallback.md` instead.

- **Create Entra security groups** — one per role/department, created empty, populated as people are hired
- **Create a SharePoint site with an exact URL path** (`/sites/finance`, not an auto-generated one) — note the admin center's self-service wizard also works but PnP is far faster for more than one or two sites
- **Grant a site to a group, not a person** — add the Entra group into the site's default Owners/Members/Visitors SharePoint groups, then remove whichever individual SharePoint auto-added as the site creator, if the user's access model is "groups only, never individuals" (common once an org starts growing — ask if unsure, don't assume)
- **Create a document library with its own distinct permissions** — break its inheritance from the site, then grant specific groups specific roles (Read/Edit/Full Control) on just that library
- **Configure guest/external sharing** — both the tenant-wide ceiling and each site's own setting; sites can only be as permissive as the tenant default, never more
- **Delete a site safely** — always goes to the recycle bin first (93-day recovery window) unless the user explicitly says permanent
- **Get a batch of real local files into a library without browser automation or an upload cmdlet** — use PnP only to find or create the right site/library, then have the user sync it locally via OneDrive and move files in as a plain local copy. See `references/cookbook.md`'s "Getting files in" section.
- **Upload individual files to a library with zero manual clicks** (no OneDrive sync, no native file-picker dialog) — SharePoint's classic `Upload.aspx` page has a real HTML file input, unlike the modern UI's upload button. See `references/file-upload.md`.

## Gotchas (all learned the hard way — don't skip these)

- **`-DeviceLogin` breaks when run from a background/non-interactive shell.** It throws `WriteObject`/threading errors and silently fails to actually authenticate, because its spinner/polling UI assumes a real attached terminal. Use `-Interactive` instead — it opens the user's actual system browser and works fine even from a backgrounded process, since the auth flow itself runs in the browser, not the shell.
- **Never guess a well-known PnP client ID and pass it explicitly.** An app ID that is valid in Microsoft's own examples can still be unregistered in *this* tenant, producing `AADSTS700016: Application ... was not found in the directory`. The fix isn't a different hardcoded ID — it's `Register-PnPEntraIDAppForInteractiveLogin` to create one that actually exists in this tenant, done by the user as described above.
- **After `Set-PnPList -BreakRoleInheritance`, SharePoint auto-grants the acting admin a direct, individual Full Control role assignment** on top of whatever groups you explicitly grant — a safety net so nobody locks themselves out. If the user's model is groups-only, this individual grant needs removing afterward (see cookbook for the exact pattern); otherwise leave it.
- **Enumerating `$list.RoleAssignments` while deleting from it throws "collection was modified."** Copy it to an array first (`$assignments = @($list.RoleAssignments)`) before looping and deleting.
- **A new permission group's `-Group` parameter on `Set-PnPListPermission` needs an actual SharePoint group object**, not a raw Entra group — if you want one specific Entra group to have one specific role on one specific library, create a small dedicated SharePoint group, add the Entra group as its only member, then grant that SharePoint group the role. Don't try to pass an Entra group name directly to `-Group`.
- **Tenant-level cmdlets (`Set-PnPTenant`, `Set-PnPTenantSite`, `Remove-PnPTenantSite`, `Get-PnPTenantDeletedSite`) must connect to the `-admin.sharepoint.com` URL**, not a regular site URL.
- **`Get-PnPTenantSite` / `Get-PnPTenantDeletedSite` output can look alarming right after a bulk of `Set-PnPTenantSite` calls** (e.g., the deleted-sites list appearing to contain every site, or the active-sites list appearing empty) — this is an admin-center indexing lag, not real data loss. Before telling the user something broke, verify directly: navigate to one of the "missing" sites in a browser, or wait ~30 seconds and re-query. Don't alarm the user over a stale read.
- **Don't conclude something is impossible after one failed attempt**, especially "no admin center access" or "no site creation rights." A user who owns one site in a large org's tenant often still has rights the tenant-wide view doesn't show — e.g. subsite creation even with zero tenant-level site-creation rights (see `references/browser-fallback.md`). Try a genuinely different avenue before telling the user no.

## What stays off-limits regardless of how convenient scripting makes it

PnP PowerShell makes bulk changes easy, which raises the stakes on the same boundaries that apply everywhere else:
- Never create or modify an app registration, grant admin consent, or run any step that provisions a new identity/credential in the tenant — hand the exact command to the user and let them run it.
- Never flip a tenant-wide security setting (external sharing capability, Conditional Access, etc.) without telling the user what it unlocks tenant-wide, even when only one or two sites will actually use it.
- Prefer `Remove-PnPTenantSite`'s default recycle-bin behavior over permanent deletion unless the user explicitly asks for permanent.
