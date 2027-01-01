// Where the secret is only part of the match, the text before it is group 1.
const SECRET_PATTERNS = [
  /()-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  // Keys with a known beginning: AWS, GitHub, Slack, Google, npm, Stripe, OpenAI.
  /()\bA(?:KI|SI)A[0-9A-Z]{16}\b/g,
  /()\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,})/g,
  /()\bxox[abprs]-[A-Za-z0-9-]{10,}/g,
  /()\bAIza[\w-]{35}/g,
  /()\bnpm_[A-Za-z0-9]{36}\b/g,
  /()\b(?:[sr]k_(?:live|test)_|whsec_)[A-Za-z0-9]{10,}/g,
  /()\bsk-[\w-]{20,}/g,
  // JSON web tokens.
  /()\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]+/g,
  // A password inside an address, e.g. postgres://user:password@host.
  /(:\/\/[^\s:/@]*:)[^\s@/]+(?=@)/g,
  /(\bBearer\s+)[\w.~+/-]{16,}=*/gi,
  // A value given to something called a password, secret, token or key.
  /((?:password|passwd|secret|token|api_?-?key|access_?-?key|private_?-?key)["']?\s*[:=]\s*["'`])[^"'`\s]{8,}(?=["'`])/gi,
  /(\b[A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|KEY)=)[^\s"'`$]{8,}/g,
];

export interface MaskedText {
  text: string;
  hasSecrets: boolean;
  /** Puts the secrets back into text that was made from the masked text. */
  restore: (text: string) => string;
}

/**
 * Replaces what looks like a password or key with a placeholder, so it isn't
 * sent to another company. It can't recognize every secret.
 */
export function maskSecrets(original: string): MaskedText {
  const secrets: string[] = [];
  let text = original;
  for (const pattern of SECRET_PATTERNS) {
    text = text.replace(pattern, (match: string, before: string) => {
      const secret = match.slice(before.length);
      if (/^\[SECRET_\d+\]$/.test(secret)) return match;
      secrets.push(secret);
      return `${before}[SECRET_${secrets.length}]`;
    });
  }

  return {
    text,
    hasSecrets: secrets.length > 0,
    restore: (result) =>
      result.replace(
        /\[SECRET_(\d+)\]/g,
        (placeholder, number: string) =>
          secrets[Number(number) - 1] ?? placeholder,
      ),
  };
}
