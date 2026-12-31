"use client";

import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import {
  bracketMatching,
  indentOnInput,
  LanguageDescription,
  syntaxHighlighting,
} from "@codemirror/language";
import { languages } from "@codemirror/language-data";
import { Compartment, EditorState, type Extension } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { useEffect, useEffectEvent, useRef } from "react";

import {
  editingSizeTheme,
  editorTheme,
  highlightStyle,
} from "@/components/code/code-mirror-theme";

interface CodeMirrorProps {
  value: string;
  /** Left out when the code can only be read. */
  onChange?: (value: string) => void;
  /** A name or file extension, e.g. "python" or "py". */
  language: string;
  label: string;
  /** Ids of the texts that describe the editor. */
  describedBy?: string;
  isInvalid?: boolean;
  className?: string;
}

// These parts change while the editor is open.
const languageConfig = new Compartment();
const attributesConfig = new Compartment();

const baseExtensions: Extension = [
  lineNumbers(),
  EditorView.lineWrapping,
  syntaxHighlighting(highlightStyle),
  editorTheme,
  languageConfig.of([]),
  attributesConfig.of([]),
];

const readOnlyExtensions: Extension = [
  EditorState.readOnly.of(true),
  EditorView.editable.of(false),
];

const editingExtensions: Extension = [
  editingSizeTheme,
  history(),
  indentOnInput(),
  bracketMatching(),
  highlightActiveLine(),
  highlightActiveLineGutter(),
  keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
  // Tab indents, so Escape followed by Tab is the way out with a keyboard.
  // Escape must not reach the dialog around the editor, which would close.
  EditorView.domEventHandlers({
    keydown: (event) => {
      if (event.key === "Escape") event.stopPropagation();
      return false;
    },
  }),
];

function findLanguage(name: string) {
  return (
    LanguageDescription.matchLanguageName(languages, name, false) ??
    LanguageDescription.matchFilename(languages, `file.${name}`)
  );
}

/** A CodeMirror editor. Use `LazyCodeMirror`, not this directly. */
export function CodeMirror({
  value,
  onChange,
  language,
  label,
  describedBy,
  isInvalid = false,
  className,
}: CodeMirrorProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const isReadOnly = onChange === undefined;

  const handleChange = useEffectEvent((text: string) => onChange?.(text));
  const getInitialValue = useEffectEvent(() => value);

  useEffect(() => {
    if (!parentRef.current) return;
    const view = new EditorView({
      parent: parentRef.current,
      doc: getInitialValue(),
      extensions: [
        baseExtensions,
        isReadOnly ? readOnlyExtensions : editingExtensions,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) handleChange(update.state.doc.toString());
        }),
      ],
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [isReadOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === value) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    });
  }, [value]);

  useEffect(() => {
    let isCurrent = true;
    function setLanguage(extension: Extension) {
      if (!isCurrent) return;
      viewRef.current?.dispatch({
        effects: languageConfig.reconfigure(extension),
      });
    }

    const description = language ? findLanguage(language) : null;
    if (description) {
      // Without its highlighting, the code is still readable.
      description.load().then(setLanguage, () => setLanguage([]));
    } else {
      setLanguage([]);
    }
    return () => {
      isCurrent = false;
    };
  }, [language, isReadOnly]);

  useEffect(() => {
    const attributes: Record<string, string> = { "aria-label": label };
    if (describedBy) attributes["aria-describedby"] = describedBy;
    if (isInvalid) attributes["aria-invalid"] = "true";
    if (isReadOnly) attributes["aria-readonly"] = "true";
    viewRef.current?.dispatch({
      effects: attributesConfig.reconfigure(
        EditorView.contentAttributes.of(attributes),
      ),
    });
  }, [label, describedBy, isInvalid, isReadOnly]);

  return <div ref={parentRef} className={className} />;
}
