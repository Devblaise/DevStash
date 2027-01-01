import { Check } from "lucide-react";

import { CodeViewer } from "@/components/code/code-viewer";
import { Button } from "@/components/ui/button";
import { getCodeLanguage, isCodeType } from "@/lib/code-language";
import type { ContentImprovement } from "@/lib/validation/ai";

interface ImprovementPanelProps {
  improvement: ContentImprovement;
  currentContent: string;
  typeId: string;
  language: string;
  onAccept: () => void;
  onDismiss: () => void;
}

/** A better version to compare with the content above, before using it. */
export function ImprovementPanel({
  improvement: { content, changes },
  currentContent,
  typeId,
  language,
  onAccept,
  onDismiss,
}: ImprovementPanelProps) {
  const isSame = content.trim() === currentContent.trim();

  return (
    <section
      aria-label="Improved content"
      className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm"
    >
      <h3 className="font-medium">
        {isSame ? "AI found nothing to improve" : "Improved version"}
      </h3>
      {!isSame ? (
        <>
          {changes.length > 0 ? (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-muted-foreground">
              {changes.map((change) => (
                <li key={change} className="wrap-anywhere">
                  {change}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="max-h-80 overflow-y-auto rounded-lg">
            {isCodeType(typeId) ? (
              <CodeViewer
                code={content}
                language={getCodeLanguage(typeId, language)}
              />
            ) : (
              <pre className="rounded-lg border border-border bg-muted p-3 font-mono text-xs wrap-anywhere whitespace-pre-wrap">
                {content}
              </pre>
            )}
          </div>
        </>
      ) : null}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDismiss}>
          {isSame ? "Close" : "Keep mine"}
        </Button>
        {!isSame ? (
          <Button type="button" variant="secondary" onClick={onAccept}>
            <Check />
            Use this version
          </Button>
        ) : null}
      </div>
    </section>
  );
}
