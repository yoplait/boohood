import { z } from "zod";

export const signUpSchema = z.object({
  displayName: z.string().trim().min(1, "Enter a display name").max(60),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(200, "Use at most 200 characters"),
});

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(1, "Enter your password").max(200),
});

/** Only allow same-origin relative redirects after sign-in. */
export const nextPathSchema = z
  .string()
  .regex(/^\/(?!\/)[\w\-/?=&.%]*$/)
  .catch("/");
