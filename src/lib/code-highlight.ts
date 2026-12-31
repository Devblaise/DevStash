import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import { tagHighlighter, tags } from "@lezer/highlight";

/** Classes for each kind of code. The colours are set in globals.css. */
export const codeHighlighter = tagHighlighter([
  { tag: [tags.keyword, tags.modifier], class: "text-(--code-keyword)" },
  { tag: [tags.string, tags.regexp], class: "text-(--code-string)" },
  { tag: [tags.comment, tags.meta], class: "text-(--code-comment) italic" },
  {
    tag: [tags.number, tags.bool, tags.atom],
    class: "text-(--code-number)",
  },
  {
    tag: [
      tags.function(tags.variableName),
      tags.function(tags.propertyName),
      tags.standard(tags.variableName),
    ],
    class: "text-(--code-function)",
  },
  { tag: [tags.typeName, tags.className], class: "text-(--code-type)" },
  { tag: tags.tagName, class: "text-(--code-keyword)" },
  {
    tag: [tags.propertyName, tags.attributeName],
    class: "text-(--code-property)",
  },
  { tag: tags.heading, class: "font-bold" },
  { tag: tags.invalid, class: "text-destructive" },
]);

/** Finds a language by name or file extension, e.g. "python" or "py". */
export function findLanguage(name: string): LanguageDescription | null {
  if (!name) return null;
  return (
    LanguageDescription.matchLanguageName(languages, name, false) ??
    LanguageDescription.matchFilename(languages, `file.${name}`)
  );
}
