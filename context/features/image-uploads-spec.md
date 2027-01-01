# Image uploads

## Overview

Let users save images as items. File items come after this and reuse the same upload code.

## Requirements

### Adding an image

- "Image" becomes a type in the "New Item" dialog. Its form has an image field instead of content, plus the usual title, description, tags and collection
- Three ways to add the image: drag it in, choose it with a button, or paste it with `⌘V` / `Ctrl+V`
- The title is filled in from the file name while it is still empty
- The form shows a preview, the upload's progress and a way to choose another image
- A file that is too big or of the wrong type gets a clear message before anything is uploaded
- If the upload fails, what was typed stays, and saving can be tried again

### Viewing an image

- Cards show a small version of the image, loaded only when it is about to be seen
- The item drawer loads the full image, with a download button
- Title, description, tags and collection can be edited

### Replacing an image

- The edit form shows the current image with a download button, and takes another one in the same three ways
- Nothing changes until the form is saved. Until then "Keep current" goes back to the old image
- Saving deletes the old image, and the form says so. The title stays
- The old image doesn't count towards the storage limit while it is being replaced

### Limits

| | Free |
| --- | --- |
| One image | 5 MB |
| Total storage | 50 MB |

- Pro limits are decided when Pro can be bought. Until then Pro users get the same storage limits, because 5 GB is all that Neon's free plan has
- The small versions count towards the total
- Types: PNG, JPEG, WebP and GIF
- An image counts as one of the free plan's 50 items
- At the storage limit, the message says so and suggests deleting something

## Storage

Neon Object Storage, in the same project as the database. It works with the S3 API, so another S3 service could replace it later.

Neon's free plan has 5 GB of files and 5 GB of downloads a month for the whole project. The downloads are shared with the database, and going over **suspends the database** until the next month. So:

- The browser makes the small version before uploading: WebP, at most 640 × 1280 pixels and 200 KB. Browsers that can't make WebP make JPEG. An animated GIF becomes a still picture on the card
- Viewing links stay the same for a day, and set a long `Cache-Control`, so a browser downloads each image about once a day at most

## How an upload works

1. The browser asks the server to start an upload, with the file's name, type and size, and the small version's size
2. The server checks the user, the type, the sizes and the limits, then returns two links that work for a few minutes and only for those content types
3. The browser sends both files straight to Neon under `pending/`
4. When the form is saved, the server copies the files out of `pending/`, checks the copies' real sizes and first bytes, deletes the originals and creates the item

Moving the files matters: the upload links still work for a while, and must not be able to replace a file that was already checked. The copies are the ones to check, because Neon ignores the condition that would refuse to copy a changed file.

## Security

- The bucket is private. Viewing uses a link that expires, given only after checking that the item is the user's
- The server chooses the file's name in storage. The user's file name is only shown
- The server decides the user and the plan, never the browser
- The storage total is checked while holding the lock in `createWithinPlan()`, so uploads saved at the same time can't pass the limit
- SVG is not accepted, because it can contain scripts

## Cleaning up

- Deleting an item deletes its file. Deleting an account deletes all of the user's files, which the database's cascading deletes don't do
- Neon stores automatic deletion rules but doesn't run them. Starting an upload therefore deletes that user's own `pending/` files older than 1 day

## Setup

- A private bucket called `devstash-uploads` on each Neon branch. It exists on the development branch; the live branch needs its own
- `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in the environment, from **Connect > Storage** in the Neon Console. The names are the ones Neon gives
- The S3 client needs `forcePathStyle: true`
- Neon's buckets accept browser uploads from every site address by default. The links are what protects them, but limit the live bucket to the live address

## Notes

- Needs a migration: the names in storage of the image and its small version, and the small version's size, on `Item`. The content type stays with the file in storage
- Needs `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`
- Not included: File items, keeping older versions of an image, searching the text in images
