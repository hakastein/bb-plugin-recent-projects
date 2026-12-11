import { useCallback, useId, useMemo, useRef, type KeyboardEvent } from "react";
import { useAtom, useAtomValue } from "jotai";
import * as Slider from "@radix-ui/react-slider";
import { Icon } from "@/components/ui/icon";
import { COARSE_POINTER_ROW_HEIGHT_CLASS } from "@/components/ui/coarse-pointer-sizing";
import { LIST_HOVER_TRANSITION } from "@/components/ui/motion";
import {
  SIDEBAR_ROW_BASE_CLASS,
  SIDEBAR_ROW_GLYPH_SLOT_CLASS,
  getSidebarThreadRowPaddingLeft,
} from "@/components/ui/sidebar-row-classes";
import { cn } from "@/lib/utils";
import {
  GROUP_THREAD_LIMIT_MAX,
  type GroupThreadLimit,
} from "../../shared/preferences.js";
import { limitGroupItems } from "../model/group-thread-limit.js";
import type { ProjectThreadItem } from "../model/project-thread-groups.js";
import {
  expandedThreadGroupKeysAtom,
  sidebarGroupThreadLimitAtom,
} from "../preferences/atoms.js";

const ALL_POSITION = GROUP_THREAD_LIMIT_MAX + 1;

export interface GroupThreadLimitState {
  items: readonly ProjectThreadItem[];
  toggle: {
    hiddenCount: number;
    expanded: boolean;
    onToggle: () => void;
  } | null;
}

export function useGroupThreadLimit(
  groupKey: string | undefined,
  items: readonly ProjectThreadItem[],
  selectedThreadId: string | undefined,
): GroupThreadLimitState {
  const limit = useAtomValue(sidebarGroupThreadLimitAtom);
  const [expandedKeys, setExpandedKeys] = useAtom(expandedThreadGroupKeysAtom);
  const expanded = groupKey !== undefined && expandedKeys.has(groupKey);
  const limited = useMemo(
    () =>
      groupKey === undefined
        ? { items, hiddenCount: 0 }
        : limitGroupItems(items, limit, selectedThreadId),
    [groupKey, items, limit, selectedThreadId],
  );
  const onToggle = useCallback(() => {
    if (groupKey === undefined) return;
    setExpandedKeys((current) => {
      const next = new Set(current);
      if (!next.delete(groupKey)) next.add(groupKey);
      return next;
    });
  }, [groupKey, setExpandedKeys]);
  if (limited.hiddenCount === 0) {
    return { items, toggle: null };
  }
  return {
    items: expanded ? items : limited.items,
    toggle: { hiddenCount: limited.hiddenCount, expanded, onToggle },
  };
}

export function GroupShowMoreRow({
  depth,
  hiddenCount,
  expanded,
  onToggle,
}: {
  depth: number;
  hiddenCount: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const handleClick = () => {
    onToggle();
    if (!expanded) return;
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView({ block: "nearest" }),
    );
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={expanded}
      data-sidebar-group-show-more=""
      onClick={handleClick}
      style={{ paddingLeft: getSidebarThreadRowPaddingLeft(depth) }}
      className={cn(
        SIDEBAR_ROW_BASE_CLASS,
        COARSE_POINTER_ROW_HEIGHT_CLASS,
        LIST_HOVER_TRANSITION,
        "group/show-more cursor-pointer text-xs text-subtle-foreground outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
      )}
    >
      <span className={cn(SIDEBAR_ROW_GLYPH_SLOT_CLASS, "size-4")}>
        <Icon
          name="ChevronDown"
          className={cn(
            "size-3.5 transition-transform group-hover/show-more:text-sidebar-accent-foreground",
            expanded && "rotate-180",
          )}
        />
      </span>
      <span className="truncate">
        {expanded ? "Show less" : `Show ${hiddenCount} more`}
      </span>
    </button>
  );
}

function toPosition(limit: GroupThreadLimit): number {
  return limit === "all" ? ALL_POSITION : limit;
}

function fromPosition(position: number): GroupThreadLimit {
  return position >= ALL_POSITION ? "all" : position;
}

function formatLimit(limit: GroupThreadLimit): string {
  return limit === "all" ? "All" : String(limit);
}

const SLIDER_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

function keepSliderKeysInSlider(event: KeyboardEvent) {
  if (SLIDER_KEYS.has(event.key)) event.stopPropagation();
}

export function GroupThreadLimitSlider() {
  const [limit, setLimit] = useAtom(sidebarGroupThreadLimitAtom);
  const labelId = useId();
  return (
    <div className="px-2 pb-2 pt-[0.3125rem] text-xs">
      <div className="flex items-center gap-2">
        <Icon name="ListEnd" className="size-4 shrink-0" />
        <span id={labelId}>Threads per group</span>
        <span className="ml-auto min-w-6 text-right tabular-nums text-muted-foreground">
          {formatLimit(limit)}
        </span>
      </div>
      <Slider.Root
        min={1}
        max={ALL_POSITION}
        step={1}
        value={[toPosition(limit)]}
        onValueChange={([position]) => {
          if (position !== undefined) setLimit(fromPosition(position));
        }}
        onKeyDown={keepSliderKeysInSlider}
        className="relative mt-2.5 flex h-4 w-full min-w-40 cursor-pointer touch-none select-none items-center"
      >
        <Slider.Track className="relative h-1 grow overflow-hidden rounded-full bg-muted">
          <Slider.Range className="absolute h-full rounded-full bg-foreground/70" />
        </Slider.Track>
        <Slider.Thumb
          aria-labelledby={labelId}
          aria-valuetext={limit === "all" ? "All threads" : `${limit} threads`}
          className="block size-3.5 rounded-full border border-border bg-background shadow-sm outline-none transition-[box-shadow] hover:ring-4 hover:ring-foreground/10 focus-visible:ring-4 focus-visible:ring-ring"
        />
      </Slider.Root>
      <div
        className="mt-1 flex justify-between text-[10px] leading-3 text-subtle-foreground"
        aria-hidden="true"
      >
        <span>1</span>
        <span>All</span>
      </div>
    </div>
  );
}
