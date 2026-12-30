"use client";

// Frost Peak's own date picker (owner, 2026-12-30), used instead of the browser's calendar so it
// looks the same on every browser and matches the site: square corners, Montserrat, night-blue
// selected day, past days greyed out. A button opens a month grid in a panel that is portalled
// and fixed under the button (flips above when there is no room, like Dropdown). A hidden input
// carries `name`, so plain GET/POST forms still submit the value as YYYY-MM-DD.
// Keys: Enter/Space/↓ open · arrows move a day/week · PageUp/PageDown move a month ·
//       Home/End start/end of week · Enter picks · Esc closes.

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

type Variant = "field" | "pill" | "bare";

const TRIGGER: Record<Variant, string> = {
  field:
    "flex h-12 w-full items-center justify-between gap-3 rounded-none border border-obsidian-900/15 bg-white px-4 text-left text-base text-obsidian-900 hover:border-obsidian-900/45 focus-visible:border-obsidian-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-obsidian-900",
  pill: "flex h-11 w-full items-center gap-2.5 rounded-none border border-obsidian-900/15 bg-white px-3.5 text-left text-sm text-obsidian-900 hover:border-obsidian-900/45 focus-visible:border-obsidian-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-obsidian-900",
  bare: "flex w-full items-center justify-between gap-2 rounded-none bg-transparent text-left text-sm text-obsidian-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-obsidian-900/50",
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const PANEL_W = 312;
const PANEL_H = 372;

function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parse(v?: string | null): Date | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [y, m, d] = v.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function addDays(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function addMonths(d: Date, n: number) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}
function todayLocal() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}
const LONG = new Intl.DateTimeFormat("en-CA", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const MONTH = new Intl.DateTimeFormat("en-CA", { month: "long", year: "numeric" });
const DAY_LABEL = new Intl.DateTimeFormat("en-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function DateField({
  name,
  value,
  defaultValue,
  onChange,
  min,
  max,
  placeholder = "Add a date",
  variant = "field",
  icon = false,
  label,
  className = "",
  id,
  invalid,
  describedBy,
}: {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** YYYY-MM-DD; defaults to today, so past days can't be picked. Pass "" to allow any date. */
  min?: string;
  max?: string;
  placeholder?: string;
  variant?: Variant;
  /** Show a calendar icon before the text (pill variant). */
  icon?: boolean;
  /** Accessible name for the button when no <label> wraps it. */
  label?: ReactNode;
  className?: string;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const selected = parse(current);
  const minDate = min === "" ? null : parse(min) ?? null;
  const maxDate = parse(max);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Today is read after mount, so the server and the browser render the same button.
  const today = mounted ? todayLocal() : null;
  const floor = min === undefined ? today : minDate;

  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<Date>(() => selected ?? new Date(2000, 0, 1));
  const [pos, setPos] = useState<{ top: number; left: number; up: boolean } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const autoId = useId();
  const panelId = `${autoId}-cal`;

  const disabled = (d: Date) => (floor ? d < floor : false) || (maxDate ? d > maxDate : false);

  const commit = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const openPanel = () => {
    const start = selected ?? (floor && today && floor > today ? floor : today) ?? todayLocal();
    setFocus(start);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    setPos(null);
    if (refocus) trigger.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = trigger.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom;
      const up = below < PANEL_H + 12 && r.top > below;
      const left = Math.max(8, Math.min(r.left, window.innerWidth - PANEL_W - 8));
      setPos({ top: up ? r.top - 6 : r.bottom + 6, left, up });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || trigger.current?.contains(t)) return;
      close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the focused day focused as it moves (and when the panel first appears).
  useEffect(() => {
    if (!open || !pos) return;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${iso(focus)}"]`)?.focus();
  }, [open, pos, focus]);

  const days = useMemo(() => {
    const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
    const lead = (first.getDay() + 6) % 7; // Monday first
    const start = addDays(first, -lead);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [focus]);

  const pick = (d: Date) => {
    if (disabled(d)) return;
    commit(iso(d));
    close();
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
      Home: () => addDays(focus, -((focus.getDay() + 6) % 7)),
      End: () => addDays(focus, 6 - ((focus.getDay() + 6) % 7)),
    };
    if (moves[e.key]) {
      e.preventDefault();
      setFocus(moves[e.key]());
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  const prevMonthEnd = new Date(focus.getFullYear(), focus.getMonth(), 0);
  const canPrev = !floor || prevMonthEnd >= floor;
  const nextMonthStart = new Date(focus.getFullYear(), focus.getMonth() + 1, 1);
  const canNext = !maxDate || nextMonthStart <= maxDate;

  const text = selected ? LONG.format(selected) : placeholder;

  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-label={typeof label === "string" ? `${label}: ${selected ? DAY_LABEL.format(selected) : "not chosen"}` : undefined}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            openPanel();
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            close();
          }
        }}
        className={`${TRIGGER[variant]} ${invalid ? "!border-red-600" : ""} ${className}`}
      >
        {icon && <CalendarDays className="h-4 w-4 shrink-0 text-obsidian-700" aria-hidden="true" />}
        <span className={`min-w-0 flex-1 truncate ${selected ? "" : "text-obsidian-500"}`}>{text}</span>
        {!icon && <CalendarDays className="h-4 w-4 shrink-0 text-obsidian-700" aria-hidden="true" />}
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            ref={panel}
            id={panelId}
            role="dialog"
            aria-label="Choose a date"
            className="fp-cal z-[80] border border-obsidian-900/12 bg-white p-5 text-obsidian-900 shadow-[0_18px_50px_-12px_rgba(16,28,38,0.35)]"
            style={{ position: "fixed", left: pos.left, width: PANEL_W, ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setFocus(addMonths(focus, -1))}
                disabled={!canPrev}
                aria-label="Previous month"
                className="inline-flex h-9 w-9 items-center justify-center rounded-none text-obsidian-900 hover:bg-obsidian-900/[0.06] disabled:cursor-not-allowed disabled:opacity-25"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="text-[12px] font-medium uppercase tracking-[0.22em]" aria-live="polite">
                {MONTH.format(focus)}
              </p>
              <button
                type="button"
                onClick={() => setFocus(addMonths(focus, 1))}
                disabled={!canNext}
                aria-label="Next month"
                className="inline-flex h-9 w-9 items-center justify-center rounded-none text-obsidian-900 hover:bg-obsidian-900/[0.06] disabled:cursor-not-allowed disabled:opacity-25"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-7 border-b border-obsidian-900/10 pb-2 text-center text-[10px] uppercase tracking-[0.16em] text-obsidian-500" aria-hidden="true">
              {WEEKDAYS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div ref={grid} role="grid" onKeyDown={onGridKey} className="mt-2 grid grid-cols-7 gap-y-1">
              {days.map((d) => {
                const key = iso(d);
                const inMonth = d.getMonth() === focus.getMonth();
                const off = disabled(d);
                const isSel = selected ? key === iso(selected) : false;
                const isToday = today ? key === iso(today) : false;
                const isFocus = key === iso(focus);
                if (!inMonth) return <span key={key} aria-hidden="true" />;
                return (
                  <button
                    key={key}
                    type="button"
                    data-day={key}
                    tabIndex={isFocus ? 0 : -1}
                    disabled={off}
                    aria-pressed={isSel}
                    aria-label={`${DAY_LABEL.format(d)}${isToday ? ", today" : ""}`}
                    onClick={() => pick(d)}
                    className={[
                      "relative mx-auto inline-flex h-9 w-9 items-center justify-center rounded-none text-[13px] tabular-nums transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-obsidian-900",
                      isSel
                        ? "bg-[#101c26] font-medium text-white"
                        : off
                          ? "cursor-not-allowed text-obsidian-900/25 line-through decoration-obsidian-900/20"
                          : "text-obsidian-900 hover:bg-obsidian-900/[0.07]",
                    ].join(" ")}
                  >
                    {d.getDate()}
                    {isToday && !isSel && <span className="absolute bottom-1 left-1/2 h-[3px] w-[3px] -translate-x-1/2 bg-obsidian-900" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-obsidian-900/10 pt-3 text-[11px] uppercase tracking-[0.18em]">
              <button
                type="button"
                onClick={() => {
                  commit("");
                  close();
                }}
                className="px-1 py-1.5 text-obsidian-600 hover:text-obsidian-900"
              >
                Clear
              </button>
              {today && !disabled(today) && (
                <button type="button" onClick={() => pick(today)} className="border-b border-obsidian-900 px-1 py-1 text-obsidian-900">
                  Today
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
