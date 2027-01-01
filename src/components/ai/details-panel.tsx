import { Check, Lightbulb, Plus, ShieldAlert, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ItemAssistant } from "@/hooks/use-item-assistant";
import type { FieldSuggestion } from "@/lib/item-fields";
import { AI_TYPE_NAMES, AI_TYPES } from "@/lib/validation/ai";

const FIELD_LABELS: Record<FieldSuggestion["field"], string> = {
  typeId: "Type",
  title: "Title",
  description: "Description",
  language: "Language",
  collectionId: "Collection",
  tags: "Tags",
};

interface DetailsPanelProps {
  details: NonNullable<ItemAssistant["details"]>;
  collections: { id: string; name: string }[];
  isBusy: boolean;
  onAccept: (suggestions: FieldSuggestion[]) => void;
  onShowTip: () => void;
  onDismiss: () => void;
}

/** Suggested values, each used only when the user picks it. */
export function DetailsPanel({
  details: { suggestions, tip, hasSecrets },
  collections,
  isBusy,
  onAccept,
  onShowTip,
  onDismiss,
}: DetailsPanelProps) {
  const tags = suggestions.filter(({ field }) => field === "tags");
  const rows = suggestions.filter(({ field }) => field !== "tags");

  function getText({ field, value }: FieldSuggestion): string {
    if (field === "typeId") {
      const name = AI_TYPE_NAMES.find((key) => AI_TYPES[key].id === value);
      return name ? AI_TYPES[name].name : value;
    }
    if (field === "collectionId") {
      return collections.find(({ id }) => id === value)?.name ?? value;
    }
    return value;
  }

  return (
    <section
      aria-label="Suggested details"
      className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-medium">
          {suggestions.length > 0 ? "Suggestions" : "No details left to add"}
        </h3>
        <div className="flex gap-1">
          {suggestions.length > 1 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onAccept(suggestions)}
            >
              <Check />
              Use all
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss suggestions"
            onClick={onDismiss}
          >
            <X />
          </Button>
        </div>
      </div>

      {rows.map((suggestion) => {
        const label = FIELD_LABELS[suggestion.field];
        return (
          <div key={suggestion.field} className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="wrap-anywhere">{getText(suggestion)}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Use suggested ${label.toLowerCase()}`}
              onClick={() => onAccept([suggestion])}
            >
              Use
            </Button>
          </div>
        );
      })}

      {tags.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted-foreground">{FIELD_LABELS.tags}</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((suggestion) => (
              <Button
                key={suggestion.value}
                type="button"
                variant="outline"
                size="sm"
                aria-label={`Add tag ${suggestion.value}`}
                onClick={() => onAccept([suggestion])}
              >
                <Plus />
                {suggestion.value}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      {tip ? (
        <div className="flex items-start gap-2 border-t border-border pt-3">
          <Lightbulb
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-400"
          />
          <p className="min-w-0 flex-1 wrap-anywhere">{tip}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            focusableWhenDisabled
            className="aria-disabled:opacity-60"
            onClick={onShowTip}
          >
            Show me
          </Button>
        </div>
      ) : null}

      {hasSecrets ? (
        <p className="flex items-start gap-2 border-t border-border pt-3">
          <ShieldAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-400"
          />
          This seems to contain a password or key. It was hidden from AI, but
          it&apos;s safer not to save it here.
        </p>
      ) : null}
    </section>
  );
}
