bb's own sidebar thread list, with project and machine groups ordered by recent activity.

## What you get

- **Pinned** and **Threads** sections, plus the custom sections you create.
- Organize by project, by machine, or chronologically, with sort by updated, created, or title.
- Project and machine groups, the loose Threads group included, ordered by recent activity: groups with a running thread or a pending question first, then the freshest. The order holds still while the pointer is over the list. Organize → Order switches back to manual drag-to-reorder.
- A limit on threads per group: each group shows its most recent threads, 10 by default, and the rest behind Show more. The Threads per group slider in a group's … menu sets it from 1 to 30 or All.
- Nested child threads, worktree grouping, drag to reorder, pin, nest, and move between sections.
- Inline rename, keyboard jump shortcuts, and the same status glyphs bb draws elsewhere.
- Agent provider icons before thread titles, controlled by Organize → Rows → Provider icons.
- A metadata line under thread titles where plugins show details such as the pull request number, controlled by Organize → Rows → Metadata.
- Unread threads listed above read ones, controlled by Organize → Groups → By read status.

## How it works

The plugin reads bb's live thread view through the plugin SDK and stores your layout choices (organization, sort, section order, collapsed groups) in its own storage, synced to every open window. Sections and thread moves go through bb's public API, so `bb thread section` and this list always agree.

Pick it under Settings → Appearance → Sidebar, or disable bb's built-in Thread list plugin so this one takes over.
