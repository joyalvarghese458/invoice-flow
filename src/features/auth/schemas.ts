import { z } from "zod";

const email = z.string().trim().email("Enter a valid email address");
const password = z.string().min(8, "Password must contain at least 8 characters").max(128, "Password must contain 128 characters or fewer").regex(/[A-Za-z]/, "Password must include a letter").regex(/[0-9]/, "Password must include a number");

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
export const registerSchema = z.object({ fullName: z.string().trim().min(2, "Enter your full name"), email, password, confirmPassword: z.string(), acceptTerms: z.literal(true, { message: "You must accept the terms" }) }).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ password, confirmPassword: z.string() }).refine((value) => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
