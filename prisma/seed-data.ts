// Demo dataset for the DevStash database.
//
// Deliberately standalone — it does NOT import src/lib/mock-data.ts, which is
// temporary UI scaffolding that gets deleted once the dashboard reads from the
// database. Timestamps are relative (`daysAgo`) so "Recent Items" never goes stale.

// No id: the demo user is matched on email (its natural unique key) so the
// seed stays correct regardless of what id the row was originally created with.
export interface SeedUser {
  name: string;
  email: string;
  image: string | null;
  isPro: boolean;
}

export interface SeedItemType {
  id: string;
  name: string;
  icon: string; // lucide icon name
  color: string;
}

export interface SeedCollection {
  id: string;
  name: string;
  description: string;
  isFavorite: boolean;
}

export interface SeedItem {
  id: string;
  title: string;
  description: string;
  typeId: string;
  collectionId: string | null;
  contentType: "text" | "file";
  content?: string;
  url?: string;
  language?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  isFavorite?: boolean;
  isPinned?: boolean;
  tags: string[];
  daysAgo: number;
}

export const demoUser: SeedUser = {
  name: "Demo User",
  email: "demo@devstash.dev",
  image: null,
  isPro: false,
};

// Public, development-only credentials — hashed by seed.ts before being stored.
export const DEMO_PASSWORD = "12345678";

// Built-in types available to every user (isSystem, no owner).
export const systemItemTypes: SeedItemType[] = [
  { id: "type_snippet", name: "Snippet", icon: "Code", color: "#3b82f6" },
  { id: "type_prompt", name: "Prompt", icon: "Sparkles", color: "#8b5cf6" },
  { id: "type_note", name: "Note", icon: "StickyNote", color: "#fde047" },
  { id: "type_command", name: "Command", icon: "Terminal", color: "#f97316" },
  { id: "type_file", name: "File", icon: "File", color: "#6b7280" },
  { id: "type_image", name: "Image", icon: "Image", color: "#ec4899" },
  { id: "type_url", name: "Link", icon: "Link", color: "#10b981" },
];

export const collections: SeedCollection[] = [
  { id: "col_react", name: "React Patterns", description: "Reusable React patterns and hooks", isFavorite: true },
  { id: "col_ai", name: "AI Workflows", description: "AI prompts and workflow automations", isFavorite: true },
  { id: "col_content", name: "Content Files", description: "Docs, templates and uploads", isFavorite: false },
  { id: "col_python", name: "Python Snippets", description: "Data wrangling and scripting", isFavorite: false },
  { id: "col_shell", name: "Terminal Commands", description: "Useful shell commands for everyday development", isFavorite: false },
  { id: "col_devops", name: "DevOps", description: "Infrastructure and deployment resources", isFavorite: false },
  { id: "col_design", name: "Design Resources", description: "UI/UX resources and references", isFavorite: false },
];

export const items: SeedItem[] = [
  // ── React Patterns ──────────────────────────────────────────────
  {
    id: "item_use_debounce",
    title: "useDebounce hook",
    description: "Debounce any fast-changing value with a configurable delay.",
    typeId: "type_snippet",
    collectionId: "col_react",
    contentType: "text",
    language: "ts",
    content: `import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}`,
    isFavorite: true,
    isPinned: true,
    tags: ["react", "hooks"],
    daysAgo: 1,
  },
  {
    id: "item_use_local_storage",
    title: "useLocalStorage hook",
    description: "Persist state to localStorage with SSR-safe hydration.",
    typeId: "type_snippet",
    collectionId: "col_react",
    contentType: "text",
    language: "ts",
    content: `export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    const raw = window.localStorage.getItem(key);
    if (raw) setValue(JSON.parse(raw) as T);
  }, [key]);

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}`,
    tags: ["react", "hooks", "storage"],
    daysAgo: 4,
  },
  {
    id: "item_error_boundary",
    title: "Error boundary component",
    description: "Catch render errors and show a fallback instead of a blank page.",
    typeId: "type_snippet",
    collectionId: "col_react",
    contentType: "text",
    language: "tsx",
    content: `class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}`,
    tags: ["react", "errors"],
    daysAgo: 9,
  },
  {
    id: "item_compound_components",
    title: "Compound component pattern",
    description: "Share implicit state between related components via context.",
    typeId: "type_note",
    collectionId: "col_react",
    contentType: "text",
    content: `## Compound components

Expose a parent that owns state and children that read it from context.

- Keeps the public API declarative: \`<Tabs><Tabs.List/><Tabs.Panel/></Tabs>\`
- Avoids prop drilling and long prop lists on the parent
- Downside: children are coupled to the parent's context`,
    tags: ["react", "patterns"],
    daysAgo: 15,
  },
  {
    id: "item_rsc_cheatsheet",
    title: "React Server Components cheatsheet",
    description: "When to reach for 'use client' and when to stay on the server.",
    typeId: "type_note",
    collectionId: "col_react",
    contentType: "text",
    content: `## RSC rules of thumb

- Server by default; add \`"use client"\` only for interactivity, hooks or browser APIs
- Server components can be async and query the database directly
- Never import server-only code into a client component
- Pass serialisable props across the boundary`,
    isFavorite: true,
    tags: ["react", "nextjs"],
    daysAgo: 6,
  },
  {
    id: "item_theme_provider",
    title: "Typed context provider",
    description: "Context provider with a hook that fails loudly outside it.",
    typeId: "type_snippet",
    collectionId: "col_react",
    contentType: "text",
    language: "tsx",
    content: `import { createContext, useContext, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}`,
    tags: ["react", "patterns"],
    daysAgo: 8,
  },
  {
    id: "item_cn_utility",
    title: "cn class name utility",
    description: "Merge conditional Tailwind classes without conflicts.",
    typeId: "type_snippet",
    collectionId: "col_react",
    contentType: "text",
    language: "ts",
    content: `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`,
    tags: ["react", "css"],
    daysAgo: 17,
  },

  // ── AI Workflows ───────────────────────────────────────────────
  {
    id: "item_code_reviewer",
    title: "Senior code reviewer",
    description: "A senior-engineer persona that reviews diffs and flags issues.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `You are a senior software engineer reviewing a pull request.

Identify bugs, edge cases, security issues and unclear naming. Be concise and
prioritise the highest-impact problems first. For each finding, state the
concrete failure scenario rather than a general principle.`,
    tags: ["review", "engineering"],
    daysAgo: 2,
  },
  {
    id: "item_commit_writer",
    title: "Commit message writer",
    description: "Turns a diff into a conventional commit message.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `Write a conventional commit message for the following diff.

Rules:
- Format: type(scope): summary — imperative mood, max 72 chars
- Types: feat, fix, chore, docs, refactor, test, perf
- Add a body only when the "why" is not obvious from the summary`,
    tags: ["git", "writing"],
    daysAgo: 7,
  },
  {
    id: "item_sql_explainer",
    title: "SQL query explainer",
    description: "Explains a query in plain English and flags performance traps.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `Explain what this SQL query does in plain English, step by step.

Then call out: missing indexes, accidental cross joins, N+1 patterns, and any
predicate that prevents index usage.`,
    tags: ["sql", "database"],
    daysAgo: 11,
  },
  {
    id: "item_refactor_assistant",
    title: "Refactoring assistant",
    description: "Suggests behaviour-preserving cleanups, smallest change first.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `Refactor this code without changing its behaviour.

Prefer the smallest change that removes the duplication or clarifies intent.
Do not introduce new abstractions for a single caller. Explain each change in
one sentence.`,
    isFavorite: true,
    tags: ["refactor", "engineering"],
    daysAgo: 3,
  },
  {
    id: "item_test_generator",
    title: "Test case generator",
    description: "Derives edge cases and table-driven tests from a function.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `Given this function, list the test cases worth writing.

Cover: happy path, boundary values, empty and null inputs, and error paths.
Then write them as table-driven tests. Skip cases the type system already rules out.`,
    tags: ["testing"],
    daysAgo: 18,
  },
  {
    id: "item_docs_generator",
    title: "Documentation generator",
    description: "Writes reference docs for a function or module from its source.",
    typeId: "type_prompt",
    collectionId: "col_ai",
    contentType: "text",
    content: `Write documentation for the following code.

Include: a one-sentence summary, parameters, return value, errors thrown, and
one realistic usage example. Describe behaviour, not implementation. If
something is ambiguous from the code, ask instead of guessing.`,
    tags: ["docs", "writing"],
    daysAgo: 9,
  },

  // ── Terminal Commands ──────────────────────────────────────────
  {
    id: "item_git_reset",
    title: "Reset local git branch",
    description: "Hard reset the current branch to origin.",
    typeId: "type_command",
    collectionId: "col_shell",
    contentType: "text",
    language: "bash",
    content: `git fetch origin
git reset --hard origin/main
git clean -fd`,
    isPinned: true,
    tags: ["git", "cli"],
    daysAgo: 1,
  },
  {
    id: "item_find_large_files",
    title: "Find the largest files in a directory",
    description: "Sort files by size to track down what is eating disk space.",
    typeId: "type_command",
    collectionId: "col_shell",
    contentType: "text",
    language: "bash",
    content: `du -ah . | sort -rh | head -20`,
    tags: ["cli", "disk"],
    daysAgo: 8,
  },
  {
    id: "item_kill_port",
    title: "Kill the process on a port",
    description: "Free up a port that a crashed dev server is still holding.",
    typeId: "type_command",
    collectionId: "col_shell",
    contentType: "text",
    language: "bash",
    content: `lsof -ti tcp:3000 | xargs kill -9`,
    isFavorite: true,
    tags: ["cli", "network"],
    daysAgo: 5,
  },
  {
    id: "item_docker_cleanup",
    title: "Reclaim Docker disk space",
    description: "Prune stopped containers, unused images, networks and volumes.",
    typeId: "type_command",
    collectionId: "col_shell",
    contentType: "text",
    language: "bash",
    content: `docker system prune -af --volumes`,
    tags: ["docker", "cli"],
    daysAgo: 21,
  },
  {
    id: "item_npm_maintenance",
    title: "Audit and update npm packages",
    description: "See what is outdated, update within range, then check for advisories.",
    typeId: "type_command",
    collectionId: "col_shell",
    contentType: "text",
    language: "bash",
    content: `npm outdated
npm update
npm audit`,
    tags: ["npm", "cli"],
    daysAgo: 14,
  },

  // ── DevOps ──────────────────────────────────────────────────────
  {
    id: "item_node_dockerfile",
    title: "Multi-stage Node Dockerfile",
    description: "Build in one stage and ship only what production needs.",
    typeId: "type_snippet",
    collectionId: "col_devops",
    contentType: "text",
    language: "dockerfile",
    content: `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
USER node
CMD ["npm", "start"]`,
    tags: ["docker", "node"],
    daysAgo: 6,
  },
  {
    id: "item_deploy_migrate",
    title: "Deploy with migrations",
    description: "Apply pending Prisma migrations, then build and start the app.",
    typeId: "type_command",
    collectionId: "col_devops",
    contentType: "text",
    language: "bash",
    content: `npm ci
npx prisma migrate deploy
npm run build
npm run start`,
    tags: ["deployment", "prisma"],
    daysAgo: 4,
  },
  {
    id: "item_docker_multistage_docs",
    title: "Docker multi-stage builds",
    description: "Official guide to smaller images with multi-stage builds.",
    typeId: "type_url",
    collectionId: "col_devops",
    contentType: "text",
    url: "https://docs.docker.com/build/building/multi-stage/",
    tags: ["docker", "docs"],
    daysAgo: 11,
  },
  {
    id: "item_github_actions_docs",
    title: "GitHub Actions docs",
    description: "Official reference for CI/CD workflows on GitHub.",
    typeId: "type_url",
    collectionId: "col_devops",
    contentType: "text",
    url: "https://docs.github.com/en/actions",
    tags: ["ci", "docs"],
    daysAgo: 22,
  },

  // ── Python Snippets ─────────────────────────────────────────────
  {
    id: "item_pandas_groupby",
    title: "Pandas groupby + aggregate",
    description: "Group rows and compute multiple aggregations at once.",
    typeId: "type_snippet",
    collectionId: "col_python",
    contentType: "text",
    language: "python",
    content: `import pandas as pd

summary = (
    df.groupby("category")
      .agg(total=("amount", "sum"), avg=("amount", "mean"), n=("id", "count"))
      .reset_index()
)`,
    tags: ["pandas", "data"],
    daysAgo: 10,
  },
  {
    id: "item_httpx_async",
    title: "Concurrent HTTP requests with httpx",
    description: "Fetch many URLs in parallel with a shared async client.",
    typeId: "type_snippet",
    collectionId: "col_python",
    contentType: "text",
    language: "python",
    content: `import asyncio, httpx

async def fetch_all(urls: list[str]) -> list[httpx.Response]:
    async with httpx.AsyncClient(timeout=10) as client:
        return await asyncio.gather(*(client.get(u) for u in urls))`,
    tags: ["python", "async"],
    daysAgo: 13,
  },
  {
    id: "item_csv_to_parquet",
    title: "Convert CSV to Parquet",
    description: "Shrink large CSVs and make them far faster to query.",
    typeId: "type_snippet",
    collectionId: "col_python",
    contentType: "text",
    language: "python",
    content: `import pandas as pd

df = pd.read_csv("input.csv")
df.to_parquet("output.parquet", compression="snappy", index=False)`,
    tags: ["data", "pandas"],
    daysAgo: 24,
  },
  {
    id: "item_retry_decorator",
    title: "Retry decorator with backoff",
    description: "Retry a flaky call with exponential backoff.",
    typeId: "type_snippet",
    collectionId: "col_python",
    contentType: "text",
    language: "python",
    content: `import time, functools

def retry(times=3, delay=1.0):
    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except Exception:
                    if attempt == times - 1:
                        raise
                    time.sleep(delay * 2 ** attempt)
        return wrapper
    return decorator`,
    tags: ["python", "patterns"],
    daysAgo: 16,
  },

  // ── Content Files ───────────────────────────────────────────────
  {
    id: "item_proposal_template",
    title: "Project proposal template",
    description: "Scope, milestones and pricing sections ready to fill in.",
    typeId: "type_file",
    collectionId: "col_content",
    contentType: "file",
    fileUrl: "https://files.devstash.dev/demo/project-proposal-template.docx",
    fileName: "project-proposal-template.docx",
    fileSize: 48_213,
    tags: ["template", "docs"],
    daysAgo: 12,
  },
  {
    id: "item_onboarding_checklist",
    title: "Engineer onboarding checklist",
    description: "First-week checklist for new engineers joining the team.",
    typeId: "type_file",
    collectionId: "col_content",
    contentType: "file",
    fileUrl: "https://files.devstash.dev/demo/onboarding-checklist.md",
    fileName: "onboarding-checklist.md",
    fileSize: 6_842,
    tags: ["docs", "process"],
    daysAgo: 19,
  },
  {
    id: "item_architecture_diagram",
    title: "System architecture diagram",
    description: "Current service topology, exported from Excalidraw.",
    typeId: "type_image",
    collectionId: "col_content",
    contentType: "file",
    fileUrl: "https://files.devstash.dev/demo/architecture-2026.png",
    fileName: "architecture-2026.png",
    fileSize: 284_517,
    tags: ["architecture", "design"],
    daysAgo: 27,
  },

  // ── Design Resources ───────────────────────────────────────────
  {
    id: "item_tailwind_docs",
    title: "Tailwind v4 docs",
    description: "Official Tailwind CSS v4 documentation.",
    typeId: "type_url",
    collectionId: "col_design",
    contentType: "text",
    url: "https://tailwindcss.com/docs",
    isFavorite: true,
    tags: ["css", "docs"],
    daysAgo: 2,
  },
  {
    id: "item_radix_primitives",
    title: "Radix UI primitives",
    description: "Unstyled, accessible component primitives for React.",
    typeId: "type_url",
    collectionId: "col_design",
    contentType: "text",
    url: "https://www.radix-ui.com/primitives",
    tags: ["ui", "react"],
    daysAgo: 14,
  },
  {
    id: "item_dashboard_inspiration",
    title: "Dashboard layout inspiration",
    description: "Saved reference for the sidebar and card grid treatment.",
    typeId: "type_image",
    collectionId: "col_design",
    contentType: "file",
    fileUrl: "https://files.devstash.dev/demo/dashboard-inspiration.png",
    fileName: "dashboard-inspiration.png",
    fileSize: 512_990,
    tags: ["design", "inspiration"],
    daysAgo: 30,
  },
  {
    id: "item_material_design",
    title: "Material Design 3",
    description: "Google's design system: foundations, styles and components.",
    typeId: "type_url",
    collectionId: "col_design",
    contentType: "text",
    url: "https://m3.material.io",
    tags: ["design", "ui"],
    daysAgo: 18,
  },
  {
    id: "item_lucide_icons",
    title: "Lucide icons",
    description: "Searchable open-source icon library used in DevStash.",
    typeId: "type_url",
    collectionId: "col_design",
    contentType: "text",
    url: "https://lucide.dev/icons",
    tags: ["icons", "ui"],
    daysAgo: 23,
  },

  // ── Uncollected (items are not required to belong to a collection) ──
  {
    id: "item_pg_pooling",
    title: "Postgres connection pooling",
    description: "Notes on pooling with PgBouncer and serverless drivers.",
    typeId: "type_note",
    collectionId: null,
    contentType: "text",
    content: `## Pooling

- Use a pooler (PgBouncer / Neon) in serverless to avoid exhausting connections
- Prefer transaction mode for short-lived queries
- Keep \`max\` low per instance; many instances add up fast
- Run migrations over a direct (unpooled) connection`,
    tags: ["postgres", "database"],
    daysAgo: 20,
  },
  {
    id: "item_neon_branching",
    title: "Neon branching workflow",
    description: "Branch the database per environment; free branches auto-archive.",
    typeId: "type_note",
    collectionId: null,
    contentType: "text",
    content: `## Neon branches

- A dev branch in DATABASE_URL, a separate production branch
- Always create migrations; never push schema changes directly
- Idle branches archive automatically — the next connection unarchives them`,
    tags: [], // no tags — the UI must handle an empty tag list
    daysAgo: 26,
  },
];
