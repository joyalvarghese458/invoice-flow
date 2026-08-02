import { z } from "zod";

export const displayNameSchema = z.object({ displayName: z.string().trim().min(2, "Enter at least 2 characters").max(100, "Use 100 characters or fewer") });
export const passwordChangeSchema = z.object({ password: z.string().min(8, "Use at least 8 characters").max(128).regex(/[A-Za-z]/, "Include a letter").regex(/[0-9]/, "Include a number"), confirmPassword: z.string() }).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
