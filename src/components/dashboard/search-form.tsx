"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { SEARCH_MAX_LENGTH, searchSchema } from "@/lib/validation/search";

const OPEN_DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"]';

interface SearchFormProps {
  // Macs use ⌘K, because Ctrl+K deletes text there.
  isMac: boolean;
}

export function SearchForm({ isMac }: SearchFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const queries = useSearchParams().getAll("q");
  const search =
    pathname === "/search" && queries.length === 1
      ? searchSchema.parse(queries[0])
      : "";

  const [text, setText] = useState(search);
  const [lastLocation, setLastLocation] = useState({ pathname, search });

  // Follow the page, e.g. after the Back button or a sidebar link.
  if (pathname !== lastLocation.pathname || search !== lastLocation.search) {
    setLastLocation({ pathname, search });
    setText(search);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "k") return;
      if (event.shiftKey || event.altKey) return;
      if (event.metaKey !== isMac || event.ctrlKey === isMac) return;
      // Dialogs and the item drawer keep the focus inside themselves.
      if (document.querySelector(OPEN_DIALOG_SELECTOR)) return;

      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMac]);

  return (
    <Form
      action="/search"
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(event) => {
        if (!searchSchema.parse(text)) event.preventDefault();
      }}
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        type="search"
        name="q"
        aria-label="Search"
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
        placeholder="Search content, tags, titles & types…"
        autoComplete="off"
        maxLength={SEARCH_MAX_LENGTH}
        className="pl-9 sm:pr-16"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <kbd
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 font-sans text-xs text-muted-foreground max-sm:hidden"
      >
        {isMac ? "⌘K" : "Ctrl K"}
      </kbd>
    </Form>
  );
}
