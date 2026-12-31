import { useState } from "react";

/** Asks before an action that would throw away what was typed in a form. */
export function useDiscardGuard() {
  const [isDirty, setIsDirty] = useState(false);
  // What to do once the user agrees; null while nothing is being asked.
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  function reset() {
    setIsDirty(false);
    setPendingAction(null);
  }

  /** Runs the action now, or after confirmation when there are changes. */
  function guard(action: () => void) {
    if (isDirty) setPendingAction(() => action);
    else action();
  }

  return {
    markDirty: () => setIsDirty(true),
    reset,
    guard,
    dialogProps: {
      isOpen: pendingAction !== null,
      onCancel: () => setPendingAction(null),
      onDiscard: () => {
        pendingAction?.();
        reset();
      },
    },
  };
}
