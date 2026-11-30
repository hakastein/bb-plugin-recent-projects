import type { SidebarSectionId } from "./sidebar-section-id.js";
import type { SidebarThread } from "./sidebar-thread.js";

interface GroupActivity {
  needsAttention: boolean;
  latestAttentionAt: number;
}

function getGroupActivity(
  threads: readonly SidebarThread[] | undefined,
): GroupActivity | null {
  if (threads === undefined || threads.length === 0) return null;
  let needsAttention = false;
  let latestAttentionAt = Number.NEGATIVE_INFINITY;
  for (const thread of threads) {
    if (thread.status === "active" || thread.hasPendingInteraction) {
      needsAttention = true;
    }
    latestAttentionAt = Math.max(latestAttentionAt, thread.latestAttentionAt);
  }
  return { needsAttention, latestAttentionAt };
}

export function orderSectionsByActivity(
  manualOrder: readonly SidebarSectionId[],
  threadsBySectionId: ReadonlyMap<SidebarSectionId, readonly SidebarThread[]>,
): SidebarSectionId[] {
  const ranked = manualOrder
    .filter((sectionId) => sectionId !== "pinned")
    .map((sectionId, manualIndex) => ({
      sectionId,
      manualIndex,
      activity: getGroupActivity(threadsBySectionId.get(sectionId)),
    }));
  ranked.sort((left, right) => {
    if (left.activity === null || right.activity === null) {
      if (left.activity !== right.activity) {
        return left.activity === null ? 1 : -1;
      }
      return left.manualIndex - right.manualIndex;
    }
    if (left.activity.needsAttention !== right.activity.needsAttention) {
      return left.activity.needsAttention ? -1 : 1;
    }
    const attentionDelta =
      right.activity.latestAttentionAt - left.activity.latestAttentionAt;
    return attentionDelta !== 0
      ? attentionDelta
      : left.manualIndex - right.manualIndex;
  });
  const ordered = ranked.map((entry) => entry.sectionId);
  return manualOrder.includes("pinned") ? ["pinned", ...ordered] : ordered;
}

export function reconcileFrozenOrder(
  frozen: readonly SidebarSectionId[],
  next: readonly SidebarSectionId[],
): SidebarSectionId[] {
  const nextIds = new Set(next);
  const result = frozen.filter((sectionId) => nextIds.has(sectionId));
  const kept = new Set(result);
  next.forEach((sectionId, index) => {
    if (kept.has(sectionId)) return;
    result.splice(Math.min(index, result.length), 0, sectionId);
  });
  return result;
}
