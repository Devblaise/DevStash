# 🗄️ DevStash — Project Overview

> **Store Smarter. Build Faster.**
> A centralized, AI-enhanced knowledge hub for code snippets, prompts, docs, commands, links & files.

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
| 📄 **File** | Uploaded documents and templates |
| 🖼️ **Image** | Uploaded images |
| 🔗 **URL** | Saved links and references |

> Custom item types are available to **Pro** users.

### B) Collections

Group items into collections — **mixed item types allowed**. Examples:

- `React Patterns`
- `Context Files`
- `Python Snippets`

### C) Search

Full-text search across **content, tags, titles, and types**.

### D) Authentication

- Email + Password
- GitHub OAuth

### E) Additional Features

- ⭐ Favorites & pinned items
- 🕘 Recently used
- 📥 Import from files
- ✍️ Markdown editor for text items
- 📎 File uploads (images, docs, templates)
- 📦 Export (JSON / ZIP)
- 🌙 Dark mode (default)

### F) AI Superpowers

- 🏷️ Auto-tagging
- 📋 AI summaries
- 🔍 Explain Code
- ⚡ Prompt optimization

> AI features powered by **OpenAI (`gpt-5-nano`)**.

---

## 🧱 Tech Stack

| Category | Choice | Docs |
| --- | --- | --- |
| Framework | **Next.js** (React 19) | [nextjs.org](https://nextjs.org) |
| Language | TypeScript | [typescriptlang.org](https://www.typescriptlang.org) |
| Database | Neon PostgreSQL | [neon.tech](https://neon.tech) |
| ORM | Prisma | [prisma.io](https://www.prisma.io) |
| File Storage | Neon Object Storage | [neon.com/docs/storage](https://neon.com/docs/storage/overview) |
| Caching | Redis *(optional)* | [redis.io](https://redis.io) |
| CSS / UI | Tailwind CSS v4 + shadcn/ui | [tailwindcss.com](https://tailwindcss.com) · [ui.shadcn.com](https://ui.shadcn.com) |
| Auth | Better Auth | [better-auth.com](https://www.better-auth.com) |
| AI | OpenAI | [platform.openai.com](https://platform.openai.com) |
| Payments | Stripe | [stripe.com](https://stripe.com) |
| Deployment | Vercel *(likely)* | [vercel.com](https://vercel.com) |
| Monitoring | Sentry *(later)* | [sentry.io](https://sentry.io) |

---

## 🗃️ Data Model

> Starting point — **expected to evolve**. The core domain models are below, followed by the Better Auth models.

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

### Prisma Schema — Domain Models

```prisma
model User {
  id                   String   @id @default(cuid())
  name                 String
  email                String   @unique
  emailVerified        Boolean  @default(false)
  image                String?
  isPro                Boolean  @default(false)
  stripeCustomerId     String?  @unique
  stripeSubscriptionId String?  @unique
  subscriptionStatus   String?
  subscriptionRenewsAt DateTime?
  subscriptionEndsAt   DateTime?

  items                Item[]
  itemTypes            ItemType[]
  collections          Collection[]
  tags                 Tag[]

  // Better Auth relations
  accounts             Account[]
  sessions             Session[]

  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt
}

model Item {
  id          String   @id @default(cuid())
  title       String
  contentType String   // "text" | "file"
  content     String?  // used for text-based types
  fileUrl     String?
  fileName    String?
  fileSize    Int?
  url         String?
  description String?
  language    String?  // e.g. "ts", "python" — for syntax highlighting
  isFavorite  Boolean  @default(false)
  isPinned    Boolean  @default(false)

  userId       String
  user         User        @relation(fields: [userId], references: [id], onDelete: Cascade)

  typeId       String
  type         ItemType    @relation(fields: [typeId], references: [id])

  collectionId String?
  collection   Collection? @relation(fields: [collectionId], references: [id], onDelete: SetNull)

  tags         ItemTag[]

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId])
  @@index([typeId])
  @@index([collectionId])
}

model ItemType {
  id       String   @id @default(cuid())
  name     String
  icon     String?
  color    String?
  isSystem Boolean  @default(false)

  userId   String?  // null for built-in/system types
  user     User?    @relation(fields: [userId], references: [id], onDelete: Cascade)

  items    Item[]

  @@index([userId])
}

model Collection {
  id          String   @id @default(cuid())
  name        String
  description String?
  isFavorite  Boolean  @default(false)

  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  items       Item[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([userId, name])
  @@index([userId])
}

model Tag {
  id     String    @id @default(cuid())
  name   String

  userId String
  user   User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  items  ItemTag[]

  @@unique([userId, name]) // no duplicate tag names per user
  @@index([userId])
}

model ItemTag {
  itemId String
  tagId  String

  item Item @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
  @@index([tagId])
}
```

### Prisma Schema — Better Auth Models

> Required by [Better Auth](https://www.better-auth.com/docs/adapters/prisma). Field names are fixed by the library.

```prisma
model Account {
  id                    String    @id @default(cuid())
  accountId             String // provider's user id; the User id for "credential"
  providerId            String // "credential" | "github"
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String? // scrypt hash, "credential" accounts only

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([providerId, accountId])
  @@index([userId])
}

model Session {
  id        String   @id @default(cuid())
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?

  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([identifier])
}

// Counters live in the database because serverless instances share no memory.
model RateLimit {
  id          String @id @default(cuid())
  key         String @unique
  count       Int
  lastRequest BigInt
}
```

---

## 🔌 Architecture

```mermaid
graph TD
  Client["Next.js Client (React 19)"] <--> API["Next.js API Routes"]
  API --> DB[("Neon PostgreSQL")]
  API --> Files[("Neon Object Storage")]
  API --> AI["OpenAI"]
  API --> Cache[("Redis (optional)")]
  API --> Pay["Stripe"]
```

### 🔐 Auth Flow

```mermaid
flowchart LR
  User --> Login["Login Page"]
  Login --> Auth["Better Auth"]
  Auth --> Providers{"Email / GitHub"}
  Providers --> Session["Database session"]
  Session --> App["App Access"]
```

### 🧠 AI Feature Flow

```mermaid
flowchart TD
  Content["Item Content"] --> Endpoint["API Route"]
  Endpoint --> OpenAI["OpenAI"]
  OpenAI --> Output{{"Tags / Summary / Explain / Optimize"}}
  Output --> UI["UI Update"]
```

---

## 💰 Monetization

| Plan | Price | Limits | Features |
| --- | --- | --- | --- |
| **Free** | $0 | 50 items · 3 collections | Basic search, image uploads, no AI |
| **Pro** | $8/mo · $72/yr | Unlimited | File uploads, custom types, AI features, export |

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

### MVP
- Items CRUD
- Collections
- Search
- Basic tags
- Free-tier limits

### Pro Phase
- AI features
- Custom item types
- File uploads
- Export
- Billing & upgrade flow

### Future Enhancements
- Shared collections
- Team / Org plans
- VS Code extension
- Browser extension
- Public API + CLI tool

---

## 📌 Status

- ✅ Planning complete
- 🔜 Ready for environment setup & UI scaffolding

---

🏗️ **DevStash — Store Smarter. Build Faster.**
