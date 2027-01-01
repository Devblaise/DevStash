import "server-only";

import { highlightCode } from "@lezer/highlight";

import { codeHighlighter, findLanguage } from "@/lib/code-highlight";
import { cn } from "@/lib/utils";

// More than fits in the preview, so long code isn't highlighted for nothing.
const PREVIEW_MAX_LINES = 10;
const PREVIEW_MAX_LENGTH = 2_000;

interface CodeToken {
  text: string;
  className: string;
}

async function getTokens(code: string, language: string): Promise<CodeToken[]> {
  const tokens: CodeToken[] = [];
  try {
    const support = await findLanguage(language)?.load();
    if (!support) return [{ text: code, className: "" }];

    highlightCode(
      code,
      support.language.parser.parse(code),
      codeHighlighter,
      (text, className) => tokens.push({ text, className }),
      () => tokens.push({ text: "\n", className: "" }),
    );
    return tokens;
  } catch (error) {
    // Without its colours, the code is still readable.
    console.error("Code not highlighted:", error);
    return [{ text: code, className: "" }];
  }
}

interface CodePreviewProps {
  code: string;
  language: string;
  className?: string;
}

/** The first lines of code, highlighted on the server. */
export async function CodePreview({
  code,
  language,
  className: preClassName,
}: CodePreviewProps) {
  const start = code
    .slice(0, PREVIEW_MAX_LENGTH)
    .split("\n", PREVIEW_MAX_LINES)
    .join("\n");
  const tokens = await getTokens(start, language);

  return (
    <pre
      className={cn(
        // The borders are the space above and below. Padding would show part of
        // the next line.
        "max-h-26 overflow-hidden rounded-md border-y-12 border-(--code-background) bg-(--code-background) px-3 font-mono text-xs wrap-anywhere whitespace-pre-wrap",
        preClassName,
      )}
    >
      {tokens.map(({ text, className }, index) =>
        className ? (
          <span key={index} className={className}>
            {text}
          </span>
        ) : (
          text
        ),
      )}
    </pre>
  );
}
