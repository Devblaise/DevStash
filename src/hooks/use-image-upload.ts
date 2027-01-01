import { useEffect, useRef, useState } from "react";

import { uploadImage } from "@/lib/upload-image";

/** Uploads one image at a time, and stops when the component goes away. */
export function useImageUpload() {
  // From 0 to 1; null when nothing is being uploaded.
  const [progress, setProgress] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);

  function cancel() {
    controller.current?.abort();
  }

  useEffect(() => cancel, []);

  async function upload(file: File, replacedItemId?: string) {
    const current = new AbortController();
    controller.current = current;
    setProgress(0);
    try {
      return await uploadImage(file, {
        signal: current.signal,
        onProgress: setProgress,
        replacedItemId,
      });
    } finally {
      setProgress(null);
    }
  }

  return { progress, upload, cancel };
}
