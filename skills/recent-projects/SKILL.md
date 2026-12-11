---
name: recent-projects
description: "Inspect or change the Recent projects sidebar thread list's layout preferences: organization mode, sort, section order, hidden groups, threads per group, collapsed groups, and thread row actions."
---

# Recent projects preferences

The Recent projects plugin owns the sidebar's layout state. Read it with
`bb recent-projects prefs list --json`; keys are `showProviderIcons`, `showRowMetadata`, `showEmptyProjects`, `groupThreadLimit`, `threadLifecycles`, `organizationMode`,
`environmentGrouping`, `groupByReadStatus`, `groupOrder`, `chronologicalSort`, `sortDirection`, `sectionOrder`,
`manualSectionOrder`, `machineSectionOrder`, `hiddenGroups` (including the
built-in `threads` group), `rowActions`,
`collapsedSections`, `collapsedProjects`, `collapsedThreads`,
`collapsedEnvironments`, `collapsedThreadSections`, and `collapsedMachines`.

```sh
bb recent-projects prefs list [--json]
bb recent-projects prefs get <key> [--json]
bb recent-projects prefs set <key> <value> [--json]
bb recent-projects prefs reset <key> [--json]
```

`set` takes JSON; a bare word is read as a string, so
`bb recent-projects prefs set organizationMode machine` and
`bb recent-projects prefs set manualSectionOrder '["pinned","sections","threads"]'`
both work. A value the key's schema rejects fails with
`invalid_preference_value` and leaves the stored value alone. Every open
window applies a change immediately. Sections themselves and a thread's
section are bb core state: use `bb thread section` and `bb thread update`.

On first load the plugin copies any non-default `sidebar.*` values from
`bb settings ui` once; after that the two are independent.

Collapsed groups stay collapsed when background threads appear or become
unread. Their headers retain activity indicators. Opening a thread reveals
its containing groups in that window only; neither opening a thread nor
background activity changes collapse preferences.

`environmentGrouping` decides whether sibling threads sharing one worktree
collapse into a single row: `"auto"` (default) groups them in every
organization except chronological, `false` never groups, and `true` always
groups. Children sharing their parent’s worktree stay directly beneath the
parent without another worktree header. `sortDirection` is `default` (each field's natural order: newest first
for dates, A–Z for titles), `ascending`, or `descending`.

`hiddenGroups` (default `[]`) moves groups into More, the same as a group
menu's Hide from list. Keys are `threads`, `project:<projectId>`,
`section:<sectionId>`, and `machine:<hostId>` (`machine:no-machine` for the
unassigned group); `threads` applies in every organization. Pinned cannot be
hidden, hiding keeps a group's threads, order, and collapse state, and IDs that
no longer exist stay saved without producing rows. `set` replaces the whole
list across organizations, so include existing keys to keep them hidden;
`reset` shows every group:

```sh
bb recent-projects prefs set hiddenGroups '["threads","project:proj_example"]'
```

The header's Filter menu selects Active, Archived, or both; at least one must
remain selected. `bb recent-projects prefs set threadLifecycles '["archived"]'`
shows archived threads, and `'["active","archived"]'` shows both. The default
is `'["active"]'`. Archived results load in pages; use Show more at the end
of the list. The same preference is available through `setPreference` RPC.

Organized by project, the Filter menu's Empty projects item toggles
`showEmptyProjects` (default `true`). With
`bb recent-projects prefs set showEmptyProjects false`, project groups with no
visible threads are left out; hidden threads and threads shown under Pinned
do not count. A project reappears once it has a visible thread.

`groupThreadLimit` (default `10`) is how many root rows each project, machine,
custom section, and Threads group shows before a Show N more row; `"all"`
shows everything. It takes `1` to `30` or `"all"`, and the slider under every
group menu's Filter sets it. A group never hides a single row, the open
thread stays visible past the limit, and Pinned is not limited. Show more
expands one group in the current window until Show less or a reload:

```sh
bb recent-projects prefs set groupThreadLimit 5
bb recent-projects prefs set groupThreadLimit all
```

Every write is broadcast on the plugin's `preferences` realtime channel as
`{ key, value, origin }`. `setPreference` takes an optional `origin` string
that the broadcast repeats, so an open window can ignore the echo of its own
write; CLI writes and resets broadcast `origin: null`.

`rowActions` picks up to three quick-action buttons a thread row shows on
hover, left to right before its actions menu, as thread action keys: bb's
`bb--core/split`, `bb--core/copyLink`, `bb--core/read`, `bb--core/pin`,
`bb--core/rename`, `bb--core/archive`, `bb--core/delete`, the list's
`recent-projects/move` (opens a section menu), or another plugin's
`<pluginId>/<actionId>`. Bare legacy ids such as `archive` and `core/<id>`
keys still work. The default is `'["bb--core/archive"]'` and `'[]'` leaves
only the menu. For example,
`bb recent-projects prefs set rowActions '["bb--core/pin","bb--core/archive"]'`.
In the app, a thread
row's actions menu has Customize actions, which turns that row's quick
actions into three editable slots in place; each slot picks an action, a filled
slot can Hide, and filled slots drag to reorder. Done, Escape, or a click
elsewhere finishes.

Organize → Rows → Provider icons toggles the icon before each thread title.
`showProviderIcons` defaults to `true`; use
`bb recent-projects prefs set showProviderIcons false` to hide them. Unknown
provider ids have no icon.

Organize → Rows → Metadata adds a line under each thread's title where plugins
draw metadata, such as GitHub PR Status's pull request number. Rows grow to
two lines only when a plugin shows something for them. `showRowMetadata` defaults to `false`; use
`bb recent-projects prefs set showRowMetadata true` to turn it on.

Organize → Groups → By read status lists threads that show the unread dot above
the rest, keeping the selected sort within each group. `groupByReadStatus`
defaults to `false`; use `bb recent-projects prefs set groupByReadStatus true` to
turn it on. Parents start collapsed while it is on, without changing
`collapsedThreads`, and `environmentGrouping` is ignored. The open thread keeps
its place until another thread is opened.

New threads inherit the sidebar group where creation was invoked. Pinned
creates pinned threads; custom sections supply their section; project, machine,
and general thread groups start unsectioned and unpinned. Environment rows
reuse their environment and the containing group's placement. In Pinned,
they retain the group's common underlying section for unpinning; mixed-section
groups use no underlying section.

`groupOrder` orders the top-level groups when organized by project or by
machine. `"activity"` (default) puts groups with a running thread or a pending
question first, then the rest by their most recent thread
(`latestAttentionAt`); the loose Threads group ranks alongside the others,
Pinned stays first, and groups without threads keep their manual order at the
end. While the pointer is over the list the order holds still and catches up
when the pointer leaves. Dragging groups is off in this mode. `"manual"`
restores the stored `sectionOrder` / `machineSectionOrder` and drag to
reorder. In the app it is Organize → Order.
