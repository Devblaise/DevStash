"use client";

import { useRef } from "react";

import { CodeFrame } from "@/components/code/code-frame";
import { LazyCodeMirror } from "@/components/code/lazy-code-mirror";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCodeMirrorLoaded } from "@/hooks/use-code-mirror-loaded";

interface CodeFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  language: string;
  error?: string;
}

/** A form field for code. It is a plain text box until the editor has loaded. */
export function CodeField({
  name,
  label,
  value,
  onChange,
  language,
  error,
}: CodeFieldProps) {
  const isLoaded = useCodeMirrorLoaded();
  const frameRef = useRef<HTMLDivElement>(null);
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;

  function focusEditor() {
    frameRef.current?.querySelector<HTMLElement>(".cm-content")?.focus();
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <CodeFrame
        ref={frameRef}
        language={language}
        aria-invalid={error ? true : undefined}
        className="relative transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20"
      >
        {isLoaded ? (
          <>
            {/* Holds the value for the form, and passes on the focus it gets
                from the label or a failed submit. */}
            <textarea
              id={name}
              name={name}
              value={value}
              readOnly
              tabIndex={-1}
              aria-hidden="true"
              onFocus={focusEditor}
              className="sr-only"
            />
            <LazyCodeMirror
              value={value}
              onChange={onChange}
              language={language}
              label={label}
              describedBy={error ? `${errorId} ${hintId}` : hintId}
              isInvalid={error !== undefined}
              className="text-base md:text-sm"
            />
          </>
        ) : (
          <Textarea
            id={name}
            name={name}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="max-h-80 min-h-40 rounded-none border-0 font-mono focus-visible:ring-0 dark:bg-transparent"
          />
        )}
      </CodeFrame>
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {isLoaded ? (
        <p id={hintId} className="text-xs text-muted-foreground max-sm:sr-only">
          Tab indents. Press Esc, then Tab to leave the editor.
        </p>
      ) : null}
    </div>
  );
}
