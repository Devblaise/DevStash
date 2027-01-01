import "server-only";

import { sendEmail } from "@/lib/email";

export type SignInMethod = "Email and password" | "GitHub" | "Google";

export interface SignInDetails {
  sessionId: string;
  email: string;
  method: SignInMethod;
  signedInAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
  resetUrl: string;
}

// Order matters: Edge and Opera also mention Chrome, and Chrome mentions Safari.
const BROWSERS: [RegExp, string][] = [
  [/Edg/, "Edge"],
  [/OPR\//, "Opera"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];

// iPhones mention Mac OS X, and Android mentions Linux.
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad/, "iOS"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Mac OS X/, "macOS"],
  [/Linux/, "Linux"],
];

function findName(names: [RegExp, string][], userAgent: string) {
  return names.find(([pattern]) => pattern.test(userAgent))?.[1];
}

// Only names from the lists above are used. The raw value comes from the
// visitor, who could otherwise put their own text in the email.
function describeDevice(userAgent: string): string {
  const browser = findName(BROWSERS, userAgent) ?? "Unknown browser";
  const system = findName(SYSTEMS, userAgent) ?? "unknown system";
  return `${browser} on ${system}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatTime(date: Date): string {
  const time = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
  return `${time} UTC`;
}

/**
 * Tells the account's email address about a sign-in. The user's name is left
 * out on purpose: emails aren't verified, so anyone could register someone
 * else's address with a misleading name.
 */
export async function sendSignInEmail(details: SignInDetails) {
  const intro = "Someone just signed in to the DevStash account for this email address.";
  const safe = "If this was you, there's nothing to do.";
  const { method } = details;
  const hasPassword = method === "Email and password";
  const warning = hasPassword
    ? "If it wasn't, reset your password. That also signs out every device."
    : `If it wasn't, someone else may have access to your ${method} account. Change your ${method} password.`;
  const rows = [
    ["Time", formatTime(details.signedInAt)],
    ["Method", method],
    ["Device", describeDevice(details.userAgent ?? "")],
    ["IP address", details.ipAddress || "Unknown"],
  ];

  await sendEmail({
    to: details.email,
    subject: "New sign-in to DevStash",
    text: [
      intro,
      rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      `${safe} ${warning}`,
      ...(hasPassword ? [details.resetUrl] : []),
    ].join("\n\n"),
    html: [
      `<p>${intro}</p>`,
      `<p>${rows.map(([label, value]) => `<strong>${label}:</strong> ${escapeHtml(value)}`).join("<br>")}</p>`,
      `<p>${safe} ${warning}</p>`,
      hasPassword ? `<p><a href="${details.resetUrl}">Reset your password</a></p>` : "",
    ].join(""),
    idempotencyKey: `sign-in/${details.sessionId}`,
  });
}
