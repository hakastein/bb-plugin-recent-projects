import { describe, expect, it } from "vitest";
import {
  orderSectionsByActivity,
  reconcileFrozenOrder,
} from "./activity-section-order.js";
import { makeSidebarThread } from "./fixtures.js";
import type { SidebarSectionId } from "./sidebar-section-id.js";
import type { SidebarThread } from "./sidebar-thread.js";

function threads(
  entries: Record<string, Parameters<typeof makeSidebarThread>[0][]>,
): Map<SidebarSectionId, SidebarThread[]> {
  return new Map(
    Object.entries(entries).map(([sectionId, overrides]) => [
      sectionId as SidebarSectionId,
      overrides.map((override, index) =>
        makeSidebarThread({ id: `${sectionId}-${index}`, ...override }),
      ),
    ]),
  );
}

describe("orderSectionsByActivity", () => {
  it("puts the most recently active group first, the loose threads group included", () => {
    const order = orderSectionsByActivity(
      ["project:a", "threads", "project:b"],
      threads({
        "project:a": [{ latestAttentionAt: 10 }],
        threads: [{ latestAttentionAt: 30 }],
        "project:b": [{ latestAttentionAt: 5 }, { latestAttentionAt: 20 }],
      }),
    );

    expect(order).toEqual(["threads", "project:b", "project:a"]);
  });

  it("ranks a group with a running thread or a pending question above fresher ones", () => {
    const order = orderSectionsByActivity(
      ["project:fresh", "project:running", "project:asking"],
      threads({
        "project:fresh": [{ latestAttentionAt: 100 }],
        "project:running": [{ latestAttentionAt: 1, status: "active" }],
        "project:asking": [
          { latestAttentionAt: 2, hasPendingInteraction: true },
        ],
      }),
    );

    expect(order).toEqual([
      "project:asking",
      "project:running",
      "project:fresh",
    ]);
  });

  it("keeps pinned first and empty groups last in their manual order", () => {
    const order = orderSectionsByActivity(
      ["project:empty-b", "pinned", "project:empty-a", "project:busy"],
      threads({ "project:busy": [{ latestAttentionAt: 1 }] }),
    );

    expect(order).toEqual([
      "pinned",
      "project:busy",
      "project:empty-b",
      "project:empty-a",
    ]);
  });

  it("falls back to the manual order between equally recent groups", () => {
    const order = orderSectionsByActivity(
      ["project:b", "project:a"],
      threads({
        "project:a": [{ latestAttentionAt: 7 }],
        "project:b": [{ latestAttentionAt: 7 }],
      }),
    );

    expect(order).toEqual(["project:b", "project:a"]);
  });
});

describe("reconcileFrozenOrder", () => {
  it("keeps the frozen order when only activity changed", () => {
    expect(
      reconcileFrozenOrder(
        ["pinned", "project:a", "project:b"],
        ["pinned", "project:b", "project:a"],
      ),
    ).toEqual(["pinned", "project:a", "project:b"]);
  });

  it("drops groups that disappeared and inserts new ones at their new position", () => {
    expect(
      reconcileFrozenOrder(
        ["project:a", "project:gone", "project:b"],
        ["project:new", "project:b", "project:a"],
      ),
    ).toEqual(["project:new", "project:a", "project:b"]);
  });
});
