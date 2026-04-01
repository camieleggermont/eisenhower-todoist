"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface DueDateInlineEditorProps {
  dueDate?: string;
  dueLabel?: string;
  onChangeDue: (dueDate: string | null) => void | Promise<void>;
  compact?: boolean;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function nextSaturday(base: Date): Date {
  const day = base.getDay();
  const delta = (6 - day + 7) % 7 || 7;
  return addDays(base, delta);
}

function nextMonday(base: Date): Date {
  const day = base.getDay();
  const delta = (8 - day) % 7 || 7;
  return addDays(base, delta);
}

export function DueDateInlineEditor({
  dueDate,
  dueLabel,
  onChangeDue,
  compact = false,
}: DueDateInlineEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const initialValue = useMemo(() => dueDate?.slice(0, 10) || todayIsoDate(), [dueDate]);
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isSaving, setIsSaving] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);

  const quickOptions = useMemo(() => {
    const now = new Date();
    return [
      { label: "Today", value: toIsoDate(now) },
      { label: "Tomorrow", value: toIsoDate(addDays(now, 1)) },
      { label: "This weekend", value: toIsoDate(nextSaturday(now)) },
      { label: "Next week", value: toIsoDate(nextMonday(now)) },
    ];
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setValue(initialValue);
    }
  }, [initialValue, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (!containerRef.current) return;
      if (containerRef.current.contains(event.target as Node)) return;
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setOpenUpward(false);
      return;
    }

    function updatePosition() {
      const anchorRect = containerRef.current?.getBoundingClientRect();
      if (!anchorRect) return;

      const popoverHeight = popoverRef.current?.offsetHeight ?? 320;
      const spaceBelow = window.innerHeight - anchorRect.bottom;
      const spaceAbove = anchorRect.top;
      const shouldOpenUpward =
        spaceBelow < popoverHeight + 12 && spaceAbove > spaceBelow;

      setOpenUpward(shouldOpenUpward);
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [isOpen]);

  async function commitDue(nextDue: string | null) {
    setIsSaving(true);
    try {
      await onChangeDue(nextDue);
      setIsOpen(false);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePickDate(nextDate: string) {
    if (!nextDate) return;
    setValue(nextDate);
    await commitDue(nextDate);
  }

  async function handleRemove() {
    await commitDue(null);
  }

  return (
    <div className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`${compact ? "text-[11px]" : "text-xs"} ${dueDate ? "text-red-500 dark:text-red-400" : "text-blue-600 dark:text-blue-400"} hover:underline disabled:opacity-50`}
        title={dueDate ? "Change due date" : "Set due date"}
        disabled={isSaving}
      >
        {dueDate ? dueLabel || dueDate : "+ Set due"}
      </button>

      {isOpen && (
        <div
          ref={popoverRef}
          className={`absolute left-0 z-[60] w-64 max-h-[min(26rem,70vh)] overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#252525] shadow-xl p-2 ${openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
        >
          <div className="space-y-1">
            {quickOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => handlePickDate(option.value)}
                className="w-full text-left px-2 py-1.5 rounded text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#333]"
                disabled={isSaving}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
            <label className="block text-[11px] text-gray-500 dark:text-gray-400 mb-1">Pick date</label>
            <input
              type="date"
              value={value}
              onChange={(e) => handlePickDate(e.target.value)}
              className="w-full h-8 px-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1f1f1f] text-xs text-gray-700 dark:text-gray-200"
              disabled={isSaving}
            />
          </div>

          <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="text-xs text-red-500 hover:underline disabled:opacity-50"
              disabled={isSaving || !dueDate}
            >
              No date
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
