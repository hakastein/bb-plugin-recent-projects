import type { GroupThreadLimit } from "../../shared/preferences.js";
import {
  projectThreadItemContainsThread,
  type ProjectThreadItem,
} from "./project-thread-groups.js";

export interface LimitedGroupItems {
  items: readonly ProjectThreadItem[];
  hiddenCount: number;
}

export function limitGroupItems(
  items: readonly ProjectThreadItem[],
  limit: GroupThreadLimit,
  selectedThreadId: string | undefined,
): LimitedGroupItems {
  if (limit === "all" || items.length <= limit + 1) {
    return { items, hiddenCount: 0 };
  }
  const visible = items.filter(
    (item, index) =>
      index < limit ||
      (selectedThreadId !== undefined &&
        projectThreadItemContainsThread(item, selectedThreadId)),
  );
  const hiddenCount = items.length - visible.length;
  // A Show more row takes the same space as the one thread it would hide.
  return hiddenCount > 1
    ? { items: visible, hiddenCount }
    : { items, hiddenCount: 0 };
}
