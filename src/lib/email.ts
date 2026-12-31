import "server-only";

import { Resend } from "resend";

// Resend's shared test sender. It only delivers to the Resend account owner, so
// set EMAIL_FROM to an address on a verified domain to reach everyone else.
const TEST_SENDER = "DevStash <onboarding@resend.dev>";

interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
  // Resend ignores a repeat of the same key, so a retry can't send twice.
  idempotencyKey: string;
}

/**
 * Sends an email. Failures are logged, not thrown, so a problem with email
 * never breaks what the user was doing. Logs leave out the recipient.
 */
export async function sendEmail({ idempotencyKey, ...email }: Email) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Email not sent: RESEND_API_KEY is not set.");
    return;
  }

  try {
    const { error } = await new Resend(apiKey).emails.send(
      { from: process.env.EMAIL_FROM || TEST_SENDER, ...email },
      { idempotencyKey },
    );
    if (error) console.error(`Email not sent: ${error.name}: ${error.message}`);
  } catch (error) {
    console.error("Email not sent:", error);
  }
}
