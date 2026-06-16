export interface MockUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  isPro: boolean;
}

export interface MockItemType {
  id: string;
  name: string;
  icon: string; // lucide icon name
  color: string;
  isSystem: boolean;
}

export interface MockCollection {
  id: string;
  name: string;
  description: string;
  isFavorite: boolean;
  itemCount: number;
}

export interface MockItem {
  id: string;
  title: string;
  description: string;
  contentType: "text" | "file";
  content: string | null;
  url: string | null;
  language: string | null; // for syntax highlighting on snippets/commands
  isFavorite: boolean;
  isPinned: boolean;
  typeId: string;
  collectionId: string | null;
  tags: string[];
  updatedAt: string;
}

export const currentUser: MockUser = {
  id: "user_1",
  name: "Demo User",
  email: "demo@devstash.dev",
  image: null,
  isPro: false,
};

export const itemTypes: MockItemType[] = [
  { id: "type_snippet", name: "Snippet", icon: "Code", color: "#22c55e", isSystem: true },
  { id: "type_prompt", name: "Prompt", icon: "MessageSquare", color: "#a855f7", isSystem: true },
  { id: "type_note", name: "Note", icon: "FileText", color: "#3b82f6", isSystem: true },
  { id: "type_command", name: "Command", icon: "Terminal", color: "#f59e0b", isSystem: true },
  { id: "type_file", name: "File", icon: "File", color: "#64748b", isSystem: true },
  { id: "type_image", name: "Image", icon: "Image", color: "#ec4899", isSystem: true },
  { id: "type_url", name: "URL", icon: "Link", color: "#06b6d4", isSystem: true },
];

export const collections: MockCollection[] = [
  { id: "col_react", name: "React Patterns", description: "Hooks, components and patterns", isFavorite: true, itemCount: 8 },
  { id: "col_ai", name: "AI Prompts", description: "Reusable prompts for coding and writing", isFavorite: true, itemCount: 12 },
  { id: "col_content", name: "Content Files", description: "Docs, templates and uploads", isFavorite: false, itemCount: 5 },
  { id: "col_python", name: "Python Snippets", description: "Data wrangling and scripting", isFavorite: false, itemCount: 7 },
  { id: "col_shell", name: "Shell & CLI", description: "Terminal commands and one-liners", isFavorite: false, itemCount: 9 },
  { id: "col_design", name: "Design Refs", description: "UI inspiration and references", isFavorite: false, itemCount: 4 },
];

export const items: MockItem[] = [
  {
    id: "item_1",
    title: "useDebounce hook",
    description: "Debounce any fast-changing value with a configurable delay.",
    contentType: "text",
    content:
      "import { useEffect, useState } from \"react\";\n\nexport function useDebounce<T>(value: T, delay = 300): T {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const id = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(id);\n  }, [value, delay]);\n  return debounced;\n}",
    url: null,
    language: "ts",
    isFavorite: true,
    isPinned: true,
    typeId: "type_snippet",
    collectionId: "col_react",
    tags: ["react", "hooks"],
    updatedAt: "2026-06-14T09:24:00.000Z",
  },
  {
    id: "item_2",
    title: "Senior code reviewer",
    description: "A senior-engineer persona that reviews diffs and flags issues.",
    contentType: "text",
    content:
      "You are a senior software engineer reviewing a pull request. Identify bugs, edge cases, security issues and unclear naming. Be concise and prioritize the highest-impact problems first.",
    url: null,
    language: null,
    isFavorite: false,
    isPinned: false,
    typeId: "type_prompt",
    collectionId: "col_ai",
    tags: ["review", "engineering"],
    updatedAt: "2026-06-13T16:02:00.000Z",
  },
  {
    id: "item_3",
    title: "Reset local git branch",
    description: "Hard reset the current branch to origin.",
    contentType: "text",
    content: "git fetch origin\ngit reset --hard origin/main\ngit clean -fd",
    url: null,
    language: "bash",
    isFavorite: false,
    isPinned: true,
    typeId: "type_command",
    collectionId: "col_shell",
    tags: ["git", "cli"],
    updatedAt: "2026-06-15T11:40:00.000Z",
  },
  {
    id: "item_4",
    title: "Postgres connection pooling",
    description: "Notes on pooling with PgBouncer and serverless drivers.",
    contentType: "text",
    content:
      "## Pooling\n\n- Use a pooler (PgBouncer / Neon) in serverless to avoid exhausting connections.\n- Prefer transaction mode for short-lived queries.\n- Keep `max` low per instance; many instances add up fast.",
    url: null,
    language: null,
    isFavorite: false,
    isPinned: false,
    typeId: "type_note",
    collectionId: null,
    tags: ["postgres", "database"],
    updatedAt: "2026-06-12T08:15:00.000Z",
  },
  {
    id: "item_5",
    title: "Pandas groupby + aggregate",
    description: "Group rows and compute multiple aggregations at once.",
    contentType: "text",
    content:
      "import pandas as pd\n\nsummary = (\n    df.groupby(\"category\")\n      .agg(total=(\"amount\", \"sum\"), avg=(\"amount\", \"mean\"), n=(\"id\", \"count\"))\n      .reset_index()\n)",
    url: null,
    language: "python",
    isFavorite: false,
    isPinned: false,
    typeId: "type_snippet",
    collectionId: "col_python",
    tags: ["pandas", "data"],
    updatedAt: "2026-06-11T14:48:00.000Z",
  },
  {
    id: "item_6",
    title: "Tailwind v4 docs",
    description: "Official Tailwind CSS v4 documentation.",
    contentType: "text",
    content: null,
    url: "https://tailwindcss.com/docs",
    language: null,
    isFavorite: true,
    isPinned: false,
    typeId: "type_url",
    collectionId: "col_design",
    tags: ["css", "docs"],
    updatedAt: "2026-06-10T19:30:00.000Z",
  },
];
