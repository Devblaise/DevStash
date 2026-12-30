-- Built-in item types, so every database has them without the seed.
-- Same ids and values as prisma/seed-data.ts. Safe to re-run.
INSERT INTO "ItemType" ("id", "name", "icon", "color", "isSystem") VALUES
  ('type_snippet', 'Snippet', 'Code', '#3b82f6', true),
  ('type_prompt', 'Prompt', 'Sparkles', '#8b5cf6', true),
  ('type_note', 'Note', 'StickyNote', '#fde047', true),
  ('type_command', 'Command', 'Terminal', '#f97316', true),
  ('type_file', 'File', 'File', '#6b7280', true),
  ('type_image', 'Image', 'Image', '#ec4899', true),
  ('type_url', 'Link', 'Link', '#10b981', true)
ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "icon" = EXCLUDED."icon",
  "color" = EXCLUDED."color",
  "isSystem" = EXCLUDED."isSystem";
