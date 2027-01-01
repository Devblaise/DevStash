import { z } from "zod";

// The same limits as Better Auth's defaults, which the server enforces.
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_HINT = `At least ${PASSWORD_MIN_LENGTH} characters.`;

const email = z.email("Enter a valid email address.");
const password = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`,
  );

export const signInSchema = z.object({ email, password });

export const forgotPasswordSchema = z.object({ email });

const newPassword = { password, confirmPassword: z.string() };

function passwordsMatch(values: { password: string; confirmPassword: string }) {
  return values.password === values.confirmPassword;
}

const mismatch = {
  error: "Passwords do not match.",
  path: ["confirmPassword"],
};

export const resetPasswordSchema = z
  .object(newPassword)
  .refine(passwordsMatch, mismatch);

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    ...newPassword,
  })
  .refine(passwordsMatch, mismatch);

/** Asks for the account's own email, so it can't be deleted by accident. */
export function deleteAccountSchema(accountEmail: string) {
  return z.object({
    confirmEmail: z
      .string()
      .trim()
      .refine((value) => value.toLowerCase() === accountEmail.toLowerCase(), {
        error: "This doesn't match your email address.",
      }),
  });
}

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name."),
    email,
    ...newPassword,
  })
  .refine(passwordsMatch, mismatch);
