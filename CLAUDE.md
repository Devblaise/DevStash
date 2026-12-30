# DevStash

A developer knowledge hub for snippets, commands, prompts, notes, files, images, links and custom types.

## Context Files

Read the following to get the full context of the project:

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md

## Commands

```bash
npm run dev     # start dev server at http://localhost:3000
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint (flat config, eslint-config-next)
```

## Neon MCP

Always use the **development** branch when using the Neon MCP server.

- The development branch is the one whose compute endpoint is `ep-cool-mountain-asmtteb4` (database `neondb`). Identify it by that endpoint, not by its name or by being the project's default branch.
- Before the first query in a session, find the project and branch that own this endpoint. If none does, stop and tell the user instead of picking another branch.
- Pass that project and branch explicitly on every call. Never leave the branch out, because the server may then choose a different one.
- Only use another branch, including production, when the user names it in their request. Go back to development afterwards.
- Make schema changes with Prisma migrations (`prisma migrate dev`), not with SQL or migration tools through MCP.
- Say which branch was used when reporting results.
