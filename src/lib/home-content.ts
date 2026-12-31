// Text and sample items for the home page. The page is static, so the item
// types are repeated here instead of being read from the database.

export interface HomeItemType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export const HOME_TYPES = {
  snippet: { id: "type_snippet", name: "Snippet", icon: "Code", color: "#3b82f6" },
  command: { id: "type_command", name: "Command", icon: "Terminal", color: "#f97316" },
  prompt: { id: "type_prompt", name: "Prompt", icon: "Sparkles", color: "#8b5cf6" },
  note: { id: "type_note", name: "Note", icon: "StickyNote", color: "#fde047" },
  link: { id: "type_url", name: "Link", icon: "Link", color: "#10b981" },
} satisfies Record<string, HomeItemType>;

export interface SampleItem {
  title: string;
  type: HomeItemType;
  collection: string;
  content: string;
  tags: string[];
}

export const SAMPLE_ITEMS: SampleItem[] = [
  {
    title: "useDebounce hook",
    type: HOME_TYPES.snippet,
    collection: "React Patterns",
    content: `useEffect(() => {
  const id = setTimeout(update, ms);
  return () => clearTimeout(id);
}, [value, ms]);`,
    tags: ["react", "hooks"],
  },
  {
    title: "Undo the last commit",
    type: HOME_TYPES.command,
    collection: "Terminal Commands",
    content: `# Keeps your changes staged
git reset --soft HEAD~1`,
    tags: ["git"],
  },
  {
    title: "Strict code reviewer",
    type: HOME_TYPES.prompt,
    collection: "AI Workflows",
    content:
      "Review this diff as a senior engineer. List bugs first, then edge cases, then naming. Skip praise.",
    tags: ["review", "ai"],
  },
  {
    title: "Free up port 3000",
    type: HOME_TYPES.command,
    collection: "Terminal Commands",
    content: `# Stops whatever is listening there
lsof -ti tcp:3000 | xargs kill`,
    tags: ["network"],
  },
  {
    title: "Pooled or direct connection?",
    type: HOME_TYPES.note,
    collection: "Databases",
    content:
      "The app uses the pooled URL. Migrations need the direct one, or they can hang.",
    tags: ["postgres"],
  },
  {
    title: "Tailwind CSS v4 theme variables",
    type: HOME_TYPES.link,
    collection: "Design Resources",
    content: "https://tailwindcss.com/docs/theme",
    tags: ["css"],
  },
];

// Typed into the demo by itself: one finds a title, one a tag, one a type.
export const SAMPLE_SEARCHES = ["debounce", "#git", "command"];

interface TypeDescription {
  type: HomeItemType;
  usualPlace: string;
  description: string;
}

export const TYPE_DESCRIPTIONS: TypeDescription[] = [
  {
    type: HOME_TYPES.snippet,
    usualPlace: "An old project you have to reopen",
    description: "Code in a real editor, coloured for its language.",
  },
  {
    type: HOME_TYPES.command,
    usualPlace: "Bash history, if you're lucky",
    description: "The one-liner, with a title that says what it does.",
  },
  {
    type: HOME_TYPES.prompt,
    usualPlace: "Last month's chat",
    description: "Prompts that worked, ready to copy again.",
  },
  {
    type: HOME_TYPES.note,
    usualPlace: "notes-final-2.txt",
    description: "The decision, the workaround, the reason why.",
  },
  {
    type: HOME_TYPES.link,
    usualPlace: "Bookmarks, folder “misc”",
    description: "The page you keep looking up, with your own description.",
  },
];

// At most 10 lines, because CodePreview stops there.
export const EDITOR_SAMPLE = `type Task<T> = () => Promise<T>;

export async function retry<T>(task: Task<T>, attempts = 3) {
  try {
    return await task();
  } catch (error) {
    if (attempts <= 1) throw error;
    return retry(task, attempts - 1);
  }
}`;
