import dynamic from "next/dynamic";

/**
 * The editor in its own download, because it is large. Show it only once
 * `useCodeMirrorLoaded()` is true.
 */
export const LazyCodeMirror = dynamic(
  () =>
    import("@/components/code/code-mirror").then((loaded) => loaded.CodeMirror),
  { ssr: false },
);
