import "server-only";

import { sendEmail } from "@/lib/email";

interface PasswordResetDetails {
  email: string;
  url: string;
  token: string;
}

export async function sendPasswordResetEmail({
  email,
  url,
  token,
}: PasswordResetDetails) {
  const intro = "Use this link to choose a new password for DevStash:";
  const details =
    "It works once and expires in 1 hour. Your other devices will be signed out.";
  const ignore = "If you didn't ask for this, you can ignore this email.";

  await sendEmail({
    to: email,
    subject: "Reset your DevStash password",
    text: [intro, url, details, ignore].join("\n\n"),
    html: [
      `<p>${intro}</p>`,
      `<p><a href="${url}">Choose a new password</a></p>`,
      `<p>${details}</p>`,
      `<p>${ignore}</p>`,
    ].join(""),
    idempotencyKey: `password-reset/${token}`,
  });
}
