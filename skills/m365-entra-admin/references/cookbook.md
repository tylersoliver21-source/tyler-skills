# PnP PowerShell cookbook

Assumes you're already connected: `Connect-PnPOnline -Url <site> -Interactive -ClientId <id>`. Reconnect with a different `-Url` to switch sites/admin-center within the same script — each `Connect-PnPOnline` call replaces the active connection.

## Create an Entra security group

```powershell
# Entra admin center: Groups > New group also works fine for one-offs; this is faster for several at once
New-PnPEntraIDGroup -DisplayName "Finance" -MailNickname "Finance" -SecurityEnabled -MailEnabled:$false -Description "Finance team access"
```

Look up an existing group's object ID (needed for the claims-format login name below):

```powershell
Get-PnPEntraIDGroup -Identity "Finance" | Select-Object DisplayName, Id
```

## Create a SharePoint site with an exact URL path

```powershell
Connect-PnPOnline -Url "https://<tenant>-admin.sharepoint.com" -Interactive -ClientId $ClientId
New-PnPSite -Type CommunicationSite -Title "Finance" -Url "https://<tenant>.sharepoint.com/sites/finance" -Owner "owner@<tenant>.com"
```

(`-Type TeamSite` creates one backed by a Microsoft 365 Group, with a mailbox/calendar/Teams team attached — only use that if the user actually wants those extras; a plain communication site is lighter when you just want a document space with group-based permissions.)

## Add an Entra group to a site's default permission groups

Every site gets three default SharePoint groups: `<Site> Owners`, `<Site> Members`, `<Site> Visitors` (Full Control / Edit / Read respectively). To grant an Entra group access, add it as a *member* of the right one — this is what the "Site access" panel in the browser does under the hood.

The login name format for a tenant-wide security group is `c:0t.c|tenant|<group-object-id>`:

```powershell
Connect-PnPOnline -Url "https://<tenant>.sharepoint.com/sites/finance" -Interactive -ClientId $ClientId

$ownersGroupId = (Get-PnPEntraIDGroup -Identity "Owners").Id
$financeGroupId = (Get-PnPEntraIDGroup -Identity "Finance").Id

Add-PnPGroupMember -LoginName "c:0t.c|tenant|$ownersGroupId" -Group "Finance Owners"
Add-PnPGroupMember -LoginName "c:0t.c|tenant|$financeGroupId" -Group "Finance Members"
```

### Removing the individual grant SharePoint auto-adds as site creator

`New-PnPSite` (and the browser wizard) both set the `-Owner` you passed as an *individual* member of `<Site> Owners`. If the user's model is groups-only, remove that person once the group is in place and actually carries them (i.e., they're a member of the Entra group you just added):

```powershell
$person = Get-PnPGroupMember -Group "Finance Owners" | Where-Object { $_.Title -eq "Tyler Oliver" }
if ($person) { Remove-PnPGroupMember -Group "Finance Owners" -LoginName $person.LoginName }
```

Do this per site after confirming the group grant actually succeeded — don't remove someone's only path to access.

## Document library with its own distinct permissions

```powershell
Connect-PnPOnline -Url "https://<tenant>.sharepoint.com/sites/operations" -Interactive -ClientId $ClientId

New-PnPList -Title "Field Resources" -Template DocumentLibrary -OnQuickLaunch

# Break inheritance, discarding what it inherited (ClearSubscopes also clears any already-broken child folders)
Set-PnPList -Identity "Field Resources" -BreakRoleInheritance -CopyRoleAssignments:$false -ClearSubscopes

# Owners group still needs Full Control explicitly now that inheritance is broken
Set-PnPListPermission -Identity "Field Resources" -Group "Operations Owners" -AddRole "Full Control"

# For a role that should apply to one specific Entra group on just this library,
# wrap that group in a small dedicated SharePoint group first:
New-PnPGroup -Title "Field Resources Visitors"
Add-PnPGroupMember -LoginName "c:0t.c|tenant|$opsTechniciansId" -Group "Field Resources Visitors"
Set-PnPListPermission -Identity "Field Resources" -Group "Field Resources Visitors" -AddRole "Read"
```

### Cleaning up the auto-added individual Full Control after breaking inheritance

```powershell
$ctx = Get-PnPContext
$list = Get-PnPList -Identity "Field Resources"
$ctx.Load($list.RoleAssignments)
$ctx.ExecuteQuery()
$assignments = @($list.RoleAssignments)   # copy first — deleting while enumerating throws "collection was modified"
foreach ($ra in $assignments) {
    $ctx.Load($ra.Member)
    $ctx.ExecuteQuery()
    if ($ra.Member.Title -eq "Tyler Oliver") {
        $ra.DeleteObject()
        $ctx.ExecuteQuery()
    }
}
```

### Verifying what a library actually grants

```powershell
$ctx = Get-PnPContext
$list = Get-PnPList -Identity "Field Resources"
$ctx.Load($list.RoleAssignments)
$ctx.ExecuteQuery()
foreach ($ra in $list.RoleAssignments) {
    $ctx.Load($ra.Member); $ctx.Load($ra.RoleDefinitionBindings); $ctx.ExecuteQuery()
    "$($ra.Member.Title): $(($ra.RoleDefinitionBindings | ForEach-Object Name) -join ', ')"
}
```

## Guest / external sharing

Must connect to the `-admin.sharepoint.com` URL. The tenant setting is the ceiling; a site can be more restrictive but never more permissive than the tenant default.

```powershell
Connect-PnPOnline -Url "https://<tenant>-admin.sharepoint.com" -Interactive -ClientId $ClientId

# Named guests only, no anonymous "Anyone" links — the usual choice unless the user asks for anonymous links specifically
Set-PnPTenant -SharingCapability ExternalUserSharingOnly

# Then explicitly set each site — don't rely on "whatever the tenant allows" being what you want per-site
Set-PnPTenantSite -Url "https://<tenant>.sharepoint.com/sites/marketing" -SharingCapability ExternalUserSharingOnly
Set-PnPTenantSite -Url "https://<tenant>.sharepoint.com/sites/finance" -SharingCapability Disabled
```

`SharingCapability` values: `Disabled`, `ExistingExternalUserSharingOnly` (guests already in the directory, no new invites), `ExternalUserSharingOnly` (new + existing named guests, no anonymous links), `ExternalUserAndGuestSharing` (includes anonymous links — rarely what's wanted for business data).

## Getting files in — without uploading via PnP or the browser

For moving a batch of real local files (financial workbooks, a folder
of assets) into a library, don't reach for `Add-PnPFile` in a loop or
browser-automation clicks on the modern "Create or upload" button —
clicking that button triggers a native OS file-picker dialog browser
automation cannot see or interact with. PnP's job here is only to find
or make the destination; the file transfer itself goes one of two ways,
depending on whether a human is actually available to click once:

- **A human is present and this is a one-time bulk move**: have them
  click **Sync** on the library (signs into the right account if OneDrive
  asks), which mounts it locally, then move files in as a plain local
  copy — see the steps below. This needs to be their own real click, not
  a scripted one — a synthetic click on OneDrive's Sync button does not
  reliably trigger the `odopen://` protocol handoff to the native app.
- **No human available, or this needs to be repeatable/unattended**: use
  the classic `Upload.aspx` page instead, which has a real HTML file
  input the `file_upload` tool can target directly, no native dialog
  involved. See `references/file-upload.md` — this is the one to reach
  for when asked to build something reusable (a skill, a script) rather
  than do a single reorg by hand.

1. **Find the right site.** List all sites from the admin connection and
   pick by name — a site literally named for the content's category
   (`finance` for financial documents) is usually the match:
   ```powershell
   Connect-PnPOnline -Url "https://<tenant>-admin.sharepoint.com" -Interactive -ClientId $ClientId
   Get-PnPTenantSite | Select-Object Url, Title
   ```
2. **Create the destination folder** in that site's default library (or
   check it's already there):
   ```powershell
   Connect-PnPOnline -Url "https://<tenant>.sharepoint.com/sites/finance" -Interactive -ClientId $ClientId
   Get-PnPFolderItem -FolderSiteRelativeUrl "Shared Documents" | Select-Object Name
   Resolve-PnPFolder -SiteRelativePath "Shared Documents/<folder name>"
   ```
3. **Hand the rest to the user's browser + OneDrive, not automation.**
   Tell them to open that library in SharePoint and click **Sync** in
   the toolbar (signing into the right account if OneDrive asks). It'll
   mount locally at `~/Library/CloudStorage/OneDrive-<name>` (macOS) —
   confirm the exact folder name by listing `~/Library/CloudStorage/`
   once they say it's done, rather than guessing the name OneDrive chose.
4. **Move the files with a plain local copy**, then verify byte-for-byte
   before telling the user it's safe to delete the originals — `cp`
   doesn't guarantee integrity on its own:
   ```bash
   cp "<source>/"*.xlsx "~/Library/CloudStorage/OneDrive-<name>/<folder>/"
   diff <(cd "<source>" && shasum *.xlsx | sort) \
        <(cd ~/Library/CloudStorage/OneDrive-<name>/<folder> && shasum *.xlsx | sort)
   ```
   Empty `diff` output means every file matches. OneDrive uploads to
   SharePoint itself in the background after this — no further action
   needed, though it's worth telling the user to check the sync status
   icon (or the site itself) before relying on it as the source of truth,
   since the upload isn't instant.

This avoids needing `-Interactive` browser automation or any upload
cmdlet for the data movement itself — only the one-time "click Sync" is
the user's own hands, same spirit as the app-registration consent step.

## Deleting a site safely

```powershell
Connect-PnPOnline -Url "https://<tenant>-admin.sharepoint.com" -Interactive -ClientId $ClientId
Remove-PnPTenantSite -Url "https://<tenant>.sharepoint.com/sites/old-site" -Force   # recycle bin, 93-day recovery
```

To check what's recoverable, or to restore:

```powershell
Get-PnPTenantDeletedSite
Restore-PnPTenantSite -Identity "https://<tenant>.sharepoint.com/sites/old-site"
```

Only pass `-SkipRecycleBin` if the user explicitly asked for permanent, unrecoverable deletion.
