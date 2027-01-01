import { useEffect, useEffectEvent, useState } from "react";

const hasFiles = (data: DataTransfer | null) =>
  data?.types.includes("Files") ?? false;

// Office apps copy text together with a picture of it. A copied file also comes
// with text, but that is only its name.
function isTextPaste({ target, clipboardData }: ClipboardEvent) {
  const isTextField =
    target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
  const text = clipboardData?.getData("text/plain");
  return isTextField && !!text && text !== clipboardData?.files[0]?.name;
}

/**
 * Reports a file that is dropped anywhere on the page or pasted. The whole page
 * takes drops, because a browser opens a file that is dropped beside the field,
 * and what was typed would be lost.
 */
export function useDroppedFile(onFile: (file: File) => void) {
  const [isDragging, setIsDragging] = useState(false);

  const handleData = useEffectEvent((event: Event, data: DataTransfer | null) => {
    if (!hasFiles(data)) return;
    event.preventDefault();
    const file = data?.files[0];
    if (file) onFile(file);
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    document.addEventListener(
      "paste",
      (event) => {
        if (!isTextPaste(event)) handleData(event, event.clipboardData);
      },
      { signal },
    );
    document.addEventListener(
      "dragover",
      (event) => {
        if (!hasFiles(event.dataTransfer)) return;
        event.preventDefault();
        setIsDragging(true);
      },
      { signal },
    );
    document.addEventListener(
      "dragleave",
      // Without a related target the pointer has left the window.
      (event) => !event.relatedTarget && setIsDragging(false),
      { signal },
    );
    document.addEventListener(
      "drop",
      (event) => {
        setIsDragging(false);
        handleData(event, event.dataTransfer);
      },
      { signal },
    );
    return () => controller.abort();
  }, []);

  return isDragging;
}
