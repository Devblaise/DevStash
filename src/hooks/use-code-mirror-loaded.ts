import { useEffect, useState } from "react";

/**
 * Loads the editor and says when it can be shown. Stays false if loading
 * fails, so callers keep showing plain text instead.
 */
export function useCodeMirrorLoaded(): boolean {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    import("@/components/code/code-mirror").then(
      () => isCurrent && setIsLoaded(true),
      (error: unknown) => console.error("Code editor not loaded:", error),
    );
    return () => {
      isCurrent = false;
    };
  }, []);

  return isLoaded;
}
