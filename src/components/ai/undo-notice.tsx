import { Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";

interface UndoNoticeProps {
  text: string;
  onUndo: () => void;
}

/** Says that AI changed the form, with a way back. */
export function UndoNotice({ text, onUndo }: UndoNoticeProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
      <p>{text}</p>
      <Button type="button" variant="ghost" size="sm" onClick={onUndo}>
        <Undo2 />
        Undo
      </Button>
    </div>
  );
}
