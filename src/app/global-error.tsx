"use client";

import { ErrorMessage, type ErrorPageProps } from "@/components/error-message";

import "./globals.css";

// Shown when the root layout itself fails. It replaces that layout, so it needs
// its own <html>, <body> and styles.
export default function GlobalError(props: ErrorPageProps) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="flex min-h-full flex-col">
        <title>Something went wrong | DevStash</title>
        <ErrorMessage {...props} />
      </body>
    </html>
  );
}
