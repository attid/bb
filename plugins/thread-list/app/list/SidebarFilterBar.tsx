import { useEffect, useRef, useState } from "react";
import { useAtom } from "jotai";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { COARSE_POINTER_ICON_SIZE_CLASS } from "@/components/ui/coarse-pointer-sizing";
import { SIDEBAR_CONTROL_BUTTON_CLASS } from "@/components/ui/sidebar-row-classes";
import { useIsCompactViewport } from "@/components/ui/hooks/use-compact-viewport";
import { isNonImeKey } from "@/lib/ime-keyboard";
import { sidebarFilterQueryAtom } from "../preferences/atoms.js";

export function SidebarFilterBar() {
  const compact = useIsCompactViewport();
  const [query, setQuery] = useAtom(sidebarFilterQueryAtom);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const showInput = !compact || isOpen || query.length > 0;

  useEffect(() => {
    if (showInput && isOpen) inputRef.current?.focus();
  }, [showInput, isOpen]);

  if (!showInput) {
    return (
      <div className="flex items-center px-1 pb-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Filter threads"
          className={SIDEBAR_CONTROL_BUTTON_CLASS}
          onClick={() => setIsOpen(true)}
        >
          <Icon name="Search" className={COARSE_POINTER_ICON_SIZE_CLASS} />
        </Button>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-1 px-1 pb-1"
      data-sidebar-filter-bar=""
    >
      <Icon
        name="Search"
        className="ml-1 size-4 shrink-0 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        aria-label="Filter threads"
        className="h-7 min-w-0 flex-1 text-xs"
        value={query}
        placeholder="Filter threads"
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (!isNonImeKey(event, "Escape")) return;
          event.preventDefault();
          event.stopPropagation();
          if (query.length > 0) {
            setQuery("");
          } else if (compact) {
            setIsOpen(false);
          } else {
            event.currentTarget.blur();
          }
        }}
      />
      {query.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear thread filter"
          className={SIDEBAR_CONTROL_BUTTON_CLASS}
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
        >
          <Icon name="X" className={COARSE_POINTER_ICON_SIZE_CLASS} />
        </Button>
      ) : null}
    </div>
  );
}
