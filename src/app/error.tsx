"use client";

// The dashboard layout loads data too, and an error.tsx never catches errors
// from the layout beside it. Those land here, one level up.
export { ErrorMessage as default } from "@/components/error-message";
