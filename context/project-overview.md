# 🗄️ DevStash — Project Overview

> **Store Smarter. Build Faster.**
> A centralized, AI-enhanced knowledge hub for code snippets, prompts, docs, commands, links & files.

This is the product plan. Parts marked *(planned)* aren't built yet. For how the app works
today, see `README.md` and `architecture.md`.

---

## 📌 The Problem

Developers keep their essentials scattered across too many places:

- Code snippets in VS Code or Notion
- AI prompts buried in chat histories
- Context files lost inside projects
- Useful links drowning in bookmarks
- Docs in random folders
- Commands in `.txt` files or bash history
- Project templates in GitHub gists

The result is **constant context switching, lost knowledge, and inconsistent workflows**.

➡️ **DevStash provides ONE searchable, AI-enhanced hub for all developer knowledge & resources.**

---

## 🧑‍💻 Target Users

| Persona | Core Needs |
| --- | --- |
| 👨‍💻 **Everyday Developer** | Quick access to snippets, commands, and links |
| 🤖 **AI-First Developer** | Store prompts, workflows, and context files |
| 🎓 **Content Creator / Educator** | Save course notes and reusable code |
| 🏗️ **Full-Stack Builder** | Patterns, boilerplates, and API references |

---

## ✨ Core Features

### A) Items & System Item Types

Every item belongs to one built-in type:

| Type | Description |
| --- | --- |
| 🧩 **Snippet** | Reusable code blocks (with language + syntax highlighting) |
| 💬 **Prompt** | AI prompts and templates |
| 📝 **Note** | Markdown notes |
| ⌨️ **Command** | Terminal / CLI commands |
| 📄 **File** | Uploaded documents and templates *(planned)* |
| 🖼️ **Image** | Uploaded images |
| 🔗 **Link** | Saved links and references |

> Custom item types for **Pro** users are *planned*.

### B) Collections

Group items into collections — **mixed item types allowed**. Examples:

- `React Patterns`
- `Terminal Commands`
- `Python Snippets`

### C) Search

One search across **titles, descriptions, content, links, file names, languages, tags and types**.

### D) Authentication

- Email + Password
- GitHub and Google OAuth
- Password reset and sign-in emails

### E) Additional Features

- ⭐ Favorites & pinned items
- 🕘 Recently used
- 🖼️ Image uploads
- ✍️ Code editor for snippets and commands
- 📎 Uploads of docs and templates *(planned)*
- ✍️ Markdown editor for text items *(planned)*
- 📥 Import from files *(planned)*
- 📦 Export (JSON / ZIP) *(planned)*
- 🌙 Dark mode (default)

### F) AI Superpowers

- ✏️ Draft a whole item from a short description
- 🏷️ Suggest a type, title, description, language, tags and collection
- ⚡ Improve content, including prompts
- 🔍 Explain Code *(planned)*

> AI features powered by **OpenAI (`gpt-6-luna`)**.

---

## 🧱 Tech Stack

| Category | Choice | Docs |
| --- | --- | --- |
| Framework | **Next.js** (React 19) | [nextjs.org](https://nextjs.org) |
| Language | TypeScript | [typescriptlang.org](https://www.typescriptlang.org) |
| Database | Neon PostgreSQL | [neon.tech](https://neon.tech) |
| ORM | Prisma | [prisma.io](https://www.prisma.io) |
| File Storage | Neon Object Storage | [neon.com/docs/storage](https://neon.com/docs/storage/overview) |
| Caching | Redis *(optional, not used)* | [redis.io](https://redis.io) |
| CSS / UI | Tailwind CSS v4 + shadcn/ui | [tailwindcss.com](https://tailwindcss.com) · [ui.shadcn.com](https://ui.shadcn.com) |
| Auth | Better Auth | [better-auth.com](https://www.better-auth.com) |
| AI | OpenAI | [platform.openai.com](https://platform.openai.com) |
| Payments | Stripe | [stripe.com](https://stripe.com) |
| Email | Resend | [resend.com](https://resend.com) |
| Deployment | Vercel *(likely)* | [vercel.com](https://vercel.com) |
| Monitoring | Sentry *(planned)* | [sentry.io](https://sentry.io) |

---

## 🗃️ Data Model

> The full schema is in `prisma/schema.prisma`, which is the source of truth.
> `architecture.md` explains its rules.

### Entity Relationships

```mermaid
erDiagram
  User        ||--o{ Item       : owns
  User        ||--o{ Collection : owns
  User        ||--o{ Tag        : owns
  User        ||--o{ ItemType   : "owns (custom)"
  Collection  ||--o{ Item       : contains
  ItemType    ||--o{ Item       : categorizes
  Item        ||--o{ ItemTag    : has
  Tag         ||--o{ ItemTag    : labels
```

---

## 🔌 Architecture

```mermaid
graph TD
  Client["Browser"] <--> App["Next.js: server components, Server Actions and API routes"]
  App --> DB[("Neon PostgreSQL")]
  App --> Files[("Neon Object Storage")]
  App --> AI["OpenAI"]
  App --> Pay["Stripe"]
  App --> Mail["Resend"]
```

### 🔐 Auth Flow

```mermaid
flowchart LR
  User --> Login["Login Page"]
  Login --> Auth["Better Auth"]
  Auth --> Providers{"Email / GitHub / Google"}
  Providers --> Session["Database session"]
  Session --> App["App Access"]
```

### 🧠 AI Feature Flow

```mermaid
flowchart TD
  Form["Item form"] --> Endpoint["API Route"]
  Endpoint --> OpenAI["OpenAI"]
  OpenAI --> Output{{"Draft / Details / Improve"}}
  Output --> Review["User accepts or undoes"]
  Review --> Save["User saves the item"]
```

---

## 💰 Monetization

| Plan | Price | Limits | Features |
| --- | --- | --- | --- |
| **Free** | €0 | 50 items · 3 collections | Search, image uploads, no AI |
| **Pro** | €8/mo · €72/yr | Unlimited items and collections | AI help. *Planned:* file uploads, custom types, export |

> Both plans include 50 MB of images.

> Billing via **Stripe**, with webhooks syncing subscription state back to the `User` record.

---

## 🎨 UI / UX

- 🌙 **Dark mode first**
- Minimal, developer-friendly interface
- Syntax highlighting for code
- Inspired by **Notion, Linear, and Raycast**

### Screenshots

Refer to the screenshots below as a base for the dashboard UI. it does not have to be exact. Use it as a reference 

- @context/screenshots/dashboard-ui-main.png
- @context/screenshots/dashboard-ui-drawer.png

### Layout

- **Collapsible sidebar** with filters & collections
- Main grid / list workspace
- Item drawer for viewing and editing

### Responsive

- Mobile drawer for the sidebar
- Touch-optimized icons and buttons

---

## 🗂️ Development Workflow *(course-oriented)*

- **One branch per lesson** so students can follow along and compare
- Use **Cursor / Claude Code / ChatGPT** for assistance
- **Sentry** for runtime monitoring & error tracking
- **GitHub Actions** (optional) for CI

```bash
git switch -c lesson-01-setup
```

---

## 🧭 Roadmap

### MVP ✅
- Items CRUD
- Collections
- Search
- Basic tags
- Free-tier limits

### Pro Phase
- ✅ AI help for creating items
- ✅ Image uploads
- ✅ Billing & upgrade flow
- Uploads of other files
- AI explanations of saved code
- Custom item types
- Import and export

### Future Enhancements
- Shared collections
- Team / Org plans
- VS Code extension
- Browser extension
- Public API + CLI tool

---

## 📌 Status

- ✅ MVP, billing, image uploads and AI help are built
- 🔜 The rest of the Pro phase, see the roadmap

---

🏗️ **DevStash — Store Smarter. Build Faster.**
