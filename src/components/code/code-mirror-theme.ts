import { EditorView } from "@codemirror/view";

// Colours are CSS variables from globals.css, so they follow the app's theme.
export const editorTheme = EditorView.theme({
  "&": { backgroundColor: "transparent", color: "var(--foreground)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-geist-mono)", lineHeight: "1.6" },
  ".cm-content": { padding: "0.5rem 0", caretColor: "var(--foreground)" },
  ".cm-line": { padding: "0 0.75rem" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
    color: "var(--muted-foreground)",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 0.25rem 0 0.75rem" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "transparent" },
  "&.cm-focused .cm-activeLine, &.cm-focused .cm-activeLineGutter": {
    backgroundColor: "var(--code-active-line)",
  },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "var(--code-matching-bracket)",
  },
});

// Not Tailwind classes, because CodeMirror's own styles override those.
export const editingSizeTheme = EditorView.theme({
  ".cm-scroller": { maxHeight: "20rem", overflow: "auto" },
  ".cm-content, .cm-gutter": { minHeight: "10rem" },
});
