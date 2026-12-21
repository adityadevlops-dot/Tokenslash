"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface EditorialSelectOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

interface EditorialSelectProps<T extends string = string> {
  label: string;
  value: T;
  options: EditorialSelectOption<T>[];
  onChange: (value: T) => void;
}

export default function EditorialSelect<T extends string = string>({
  label,
  value,
  options,
  onChange,
}: EditorialSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonId = useId();
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const currentIndex = options.findIndex((o) => o.value === value);
        if (currentIndex === -1 || options.length === 0) return;
        const delta = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (currentIndex + delta + options.length) % options.length;
        onChange(options[nextIndex].value);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, options, value, onChange]);

  return (
    <div ref={containerRef} className="relative text-xs text-[#57534E]">
      <label htmlFor={buttonId} className="block">
        {label}
      </label>
      <button
        id={buttonId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`mt-1 flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-left text-sm text-[#1C1917] transition-colors focus:outline-none ${
          open
            ? "border-[#EA580C] ring-2 ring-[#EA580C]/15"
            : "border-[#E5DEC9] hover:border-[#D6CCB4]"
        }`}
      >
        <span className="truncate font-medium">
          {selected?.label ?? value}
          {selected?.hint && (
            <span className="ml-1.5 font-mono text-xs font-normal text-[#78716C]">
              ({selected.hint})
            </span>
          )}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-4 w-4 shrink-0 text-[#EA580C] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[#E5DEC9] bg-[#FAF8F5] p-1 shadow-lg ring-1 ring-[#1C1917]/5"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-[#FFF7ED] font-medium text-[#C2410C]"
                      : "text-[#1C1917] hover:bg-white"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {opt.hint && (
                      <span
                        className={`font-mono text-[11px] ${
                          isSelected ? "text-[#EA580C]" : "text-[#78716C]"
                        }`}
                      >
                        {opt.hint}
                      </span>
                    )}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#EA580C]"
                      />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
