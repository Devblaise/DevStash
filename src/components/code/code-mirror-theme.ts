import { HighlightStyle } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";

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

export const highlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.modifier], color: "var(--code-keyword)" },
  { tag: [tags.string, tags.regexp], color: "var(--code-string)" },
  {
    tag: [tags.comment, tags.meta],
    color: "var(--code-comment)",
    fontStyle: "italic",
  },
  { tag: [tags.number, tags.bool, tags.atom], color: "var(--code-number)" },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.standard(tags.variableName),
    ],
    color: "var(--code-function)",
  },
  { tag: [tags.typeName, tags.className], color: "var(--code-type)" },
  { tag: tags.tagName, color: "var(--code-keyword)" },
  {
    tag: [tags.propertyName, tags.attributeName],
    color: "var(--code-property)",
  },
  { tag: tags.heading, fontWeight: "bold" },
  { tag: tags.invalid, color: "var(--destructive)" },
]);
