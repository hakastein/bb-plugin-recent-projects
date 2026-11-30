import { useCallback, useEffect, useMemo, useRef } from "react";
import { useAtom, useAtomValue } from "jotai";
import {
  sidebarGroupOrderAtom,
  sidebarHiddenGroupsAtom,
  sidebarManualSectionOrderAtom,
  sidebarMachineSectionOrderAtom,
  sidebarPointerInsideAtom,
  sidebarSectionOrderAtom,
} from "../preferences/atoms.js";
import {
  orderSectionsByActivity,
  reconcileFrozenOrder,
} from "../model/activity-section-order.js";
import type { SidebarThread } from "../model/sidebar-thread.js";
import type { OrganizationMode as SidebarOrganizationMode } from "../../shared/preferences.js";
import type { SidebarSectionId } from "../model/sidebar-section-id.js";
import {
  applyVisibleSidebarSectionOrder,
  normalizeSidebarSectionOrder,
  type LegacySidebarEntityAnchor,
} from "../model/sidebar-section-order.js";

const MODE_SECTION_ORDER_CONFIG: Record<
  SidebarOrganizationMode,
  {
    atom: typeof sidebarSectionOrderAtom;
    entityKind: "project" | "section" | "machine";
    legacyEntityAnchor: LegacySidebarEntityAnchor;
  }
> = {
  project: {
    atom: sidebarSectionOrderAtom,
    entityKind: "project",
    legacyEntityAnchor: "projects",
  },
  chronological: {
    atom: sidebarManualSectionOrderAtom,
    entityKind: "section",
    legacyEntityAnchor: "sections",
  },
  machine: {
    atom: sidebarMachineSectionOrderAtom,
    entityKind: "machine",
    legacyEntityAnchor: "machines",
  },
};

interface UseSidebarModeSectionOrderArgs {
  entitySectionIds: readonly SidebarSectionId[];
  hasThreadsSection?: boolean;
  mode: SidebarOrganizationMode;
  showPinnedSection: boolean;
  threadsBySectionId?: ReadonlyMap<SidebarSectionId, readonly SidebarThread[]>;
}

interface UseSidebarModeSectionOrderResult {
  isActivityOrdered: boolean;
  onOrderChange: (order: SidebarSectionId[]) => void;
  order: SidebarSectionId[];
  persistedOrder: SidebarSectionId[];
}

export function useSidebarModeSectionOrder({
  entitySectionIds,
  hasThreadsSection,
  mode,
  showPinnedSection,
  threadsBySectionId,
}: UseSidebarModeSectionOrderArgs): UseSidebarModeSectionOrderResult {
  const config = MODE_SECTION_ORDER_CONFIG[mode];
  const [storedOrder, setStoredOrder] = useAtom(config.atom);
  const hiddenGroups = useAtomValue(sidebarHiddenGroupsAtom);
  const hiddenGroupIds = useMemo(
    () => new Set<string>(hiddenGroups),
    [hiddenGroups],
  );
  const persistedOrder = useMemo(
    () =>
      normalizeSidebarSectionOrder({
        storedOrder,
        entitySectionIds,
        legacyEntityAnchor: config.legacyEntityAnchor,
        hasPinnedSection: true,
        ...(hasThreadsSection === undefined ? {} : { hasThreadsSection }),
      }),
    [
      config.legacyEntityAnchor,
      entitySectionIds,
      hasThreadsSection,
      storedOrder,
    ],
  );
  const manualOrder = useMemo(
    () =>
      persistedOrder.filter(
        (sectionId) =>
          (sectionId !== "pinned" || showPinnedSection) &&
          !hiddenGroupIds.has(sectionId),
      ),
    [hiddenGroupIds, persistedOrder, showPinnedSection],
  );
  const groupOrder = useAtomValue(sidebarGroupOrderAtom);
  const isActivityOrdered =
    groupOrder === "activity" && threadsBySectionId !== undefined;
  const activityOrder = useMemo(
    () =>
      isActivityOrdered
        ? orderSectionsByActivity(manualOrder, threadsBySectionId)
        : manualOrder,
    [isActivityOrdered, manualOrder, threadsBySectionId],
  );
  const pointerInside = useAtomValue(sidebarPointerInsideAtom);
  const displayedOrderRef = useRef<SidebarSectionId[] | null>(null);
  const order = useMemo(
    () =>
      isActivityOrdered && pointerInside && displayedOrderRef.current !== null
        ? reconcileFrozenOrder(displayedOrderRef.current, activityOrder)
        : activityOrder,
    [activityOrder, isActivityOrdered, pointerInside],
  );
  useEffect(() => {
    displayedOrderRef.current = order;
  }, [order]);
  const onOrderChange = useCallback(
    (nextOrder: SidebarSectionId[]) => {
      setStoredOrder(
        (current) =>
          applyVisibleSidebarSectionOrder({
            storedOrder: current,
            nextVisibleOrder: nextOrder,
            entitySectionIds,
            entityKind: config.entityKind,
            legacyEntityAnchor: config.legacyEntityAnchor,
            hasThreadsSection,
          }) ?? current,
      );
    },
    [config, entitySectionIds, hasThreadsSection, setStoredOrder],
  );
  return { isActivityOrdered, onOrderChange, order, persistedOrder };
}
