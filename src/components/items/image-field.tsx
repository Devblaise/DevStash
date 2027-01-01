"use client";

import { Download, ImageUp, Undo2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { useDroppedFile } from "@/hooks/use-dropped-file";
import type { ItemWithMeta } from "@/lib/db/items";
import { formatFileSize } from "@/lib/format";
import { IMAGE_TYPES } from "@/lib/images";
import { getImageError } from "@/lib/upload-image";
import { cn } from "@/lib/utils";

interface ImageFieldProps {
  // The newly chosen image.
  file: File | null;
  // The item being edited, whose image stays unless another is chosen.
  current?: Pick<ItemWithMeta, "image" | "fileName" | "fileSize">;
  onChoose: (file: File) => void;
  onKeepCurrent: () => void;
  isDisabled: boolean;
  // From 0 to 1; null when nothing is being uploaded.
  progress: number | null;
  error?: string;
}

function ImagePreview({ file }: { file: File }) {
  // The browser keeps the file in memory until its address is given back.
  const showFile = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return;
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local file
    <img
      ref={showFile}
      alt="Preview"
      className="max-h-48 max-w-full rounded-md object-contain"
    />
  );
}

function UploadProgress({ progress }: { progress: number }) {
  const percent = Math.round(progress * 100);
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <progress
        value={percent}
        max={100}
        aria-label="Upload"
        className="h-1.5 flex-1 appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-emerald-600 [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-emerald-600"
      />
      <span className="w-10 text-right tabular-nums">{percent}%</span>
    </div>
  );
}

function getHint(file: File | null, current: ImageFieldProps["current"]) {
  if (file) {
    return `${file.name} · ${formatFileSize(file.size)}. Choose another image`;
  }
  if (!current?.image) return "Choose an image, drop it here or paste it";
  const size = formatFileSize(current.fileSize ?? 0);
  return `${current.fileName} · ${size}. Choose, drop or paste an image to replace it`;
}

/** Takes an image that is chosen, dropped or pasted. */
export function ImageField({
  file,
  current,
  onChoose,
  onKeepCurrent,
  isDisabled,
  progress,
  error,
}: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const currentImage = current?.image;
  const message = fileError ?? (file ? null : error);

  async function handleFile(next: File) {
    if (isDisabled) return;
    const problem = await getImageError(next);
    setFileError(problem);
    if (!problem) onChoose(next);
  }

  const isDragging = useDroppedFile(handleFile);

  // The form reads the input, which doesn't know about dropped, pasted or
  // refused files.
  function syncInput() {
    const files = new DataTransfer();
    if (file) files.items.add(file);
    if (inputRef.current) inputRef.current.files = files.files;
  }
  useEffect(syncInput, [file]);

  return (
    <div className="flex flex-col gap-2">
      <span id="image-label" className="text-sm leading-none font-medium">
        Image
      </span>
      <label
        className={cn(
          "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input p-4 text-center text-sm text-muted-foreground transition-colors hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          isDragging && "border-emerald-500 bg-emerald-500/10",
          message && "border-destructive",
          isDisabled && "pointer-events-none opacity-60",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          name="image"
          accept={IMAGE_TYPES.join(",")}
          aria-labelledby="image-label image-hint"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? "image-error" : undefined}
          className="sr-only"
          onChange={(event) => {
            const next = event.target.files?.[0];
            syncInput();
            if (next) handleFile(next);
          }}
        />
        {file ? (
          <ImagePreview file={file} />
        ) : currentImage ? (
          <Image
            src={currentImage.thumbnailUrl}
            alt="Current image"
            width={0}
            height={0}
            unoptimized
            className="h-auto max-h-48 w-auto max-w-full rounded-md object-contain"
          />
        ) : (
          <ImageUp className="size-6" />
        )}
        <span id="image-hint" className="wrap-anywhere">
          {getHint(file, current)}
        </span>
        {file ? null : (
          <span className="text-xs">PNG, JPEG, WebP or GIF, up to 5 MB</span>
        )}
      </label>
      {file && currentImage ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Saving deletes the current image.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDisabled}
            onClick={() => {
              setFileError(null);
              onKeepCurrent();
            }}
          >
            <Undo2 />
            Keep current
          </Button>
        </div>
      ) : currentImage ? (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          nativeButton={false}
          render={<a href={currentImage.downloadUrl} />}
        >
          <Download />
          Download
        </Button>
      ) : null}
      {progress !== null ? <UploadProgress progress={progress} /> : null}
      {message ? (
        <p id="image-error" role="alert" className="text-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
