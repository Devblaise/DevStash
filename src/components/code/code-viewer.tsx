"use client";

import { CodeFrame } from "@/components/code/code-frame";
import { LazyCodeMirror } from "@/components/code/lazy-code-mirror";
import { useCodeMirrorLoaded } from "@/hooks/use-code-mirror-loaded";

interface CodeViewerProps {
  code: string;
  language: string;
}

/** Read-only code with line numbers and highlighting. */
export function CodeViewer({ code, language }: CodeViewerProps) {
  const isLoaded = useCodeMirrorLoaded();

  return (
    <CodeFrame language={language}>
      {isLoaded ? (
        <LazyCodeMirror
          value={code}
          language={language}
          label="Content"
          className="text-xs"
        />
      ) : (
        <pre className="px-3 py-2 font-mono text-xs leading-[1.6] wrap-anywhere whitespace-pre-wrap">
          {code}
        </pre>
      )}
    </CodeFrame>
  );
}
