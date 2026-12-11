# Recent projects for bb

bb's own sidebar thread list, with groups ordered by recent activity instead of by hand.

- Project groups and the loose **Threads** group rank together: groups with a running thread or a question waiting for you come first, then the rest by their most recent thread.
- Pinned stays on top; projects without threads keep their manual order at the bottom.
- The order holds still while the pointer is over the list and catches up when it leaves.
- **Organize → Order → Manual** brings back drag to reorder. The same works when organized by machine.
- Each group shows its 10 most recent threads and keeps the rest behind **Show N more**. The **Threads per group** slider in any group's **…** menu sets the number, up to 30 or All. The open thread always stays visible.

Everything else is bb's built-in list: rows, provider icons, quick actions, menus, sections, collapsing, drag and drop, shortcuts.

## Install

```sh
bb plugin install https://github.com/hakastein/bb-plugin-recent-projects
```

Then choose **Recent projects** under Settings → Appearance → Sidebar, or disable bb's built-in list with `bb plugin disable thread-list`.

Preferences live in this plugin's storage; `bb recent-projects prefs list` shows them.

## Upstream

A fork of bb's built-in `thread-list` plugin ([get-bb/bb](https://github.com/get-bb/bb), `plugins/thread-list`, MIT), taken at `desktop-v0.50.1`. The first commit is the unmodified fork, so `git diff <first commit>` shows every change.

## Development

```sh
npm install
npm run typecheck
npm test
npm run build
```
