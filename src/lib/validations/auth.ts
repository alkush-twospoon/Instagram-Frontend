import { z } from "zod"

export const registerSchema = z.object({
    username: z.string()
        .min(1, "Username is required.")
        .min(3, "Username must be at least 3 characters.")
        .max(30, "Username must be at most 30 characters.")
        .regex(/^[a-zA-Z0-9_.]+$/, "Username can only contain letters, numbers, periods, and underscores."),
    email: z.string()
        .min(1, "Email is required.")
        .email("Enter a valid email address."),
    password: z.string()
        .min(1, "Password is required.")
        .min(6, "Password must be at least 6 characters.")
        .regex(/[A-Za-z]/, "Password must contain at least one letter.")
        .regex(/\d/, "Password must contain at least one number.")
})

export type RegisterInput = z.infer<typeof registerSchema>

export const loginSchema = z.object({
    email: z.string()
        .min(1, "Email is required.")
        .email("Enter a valid email address."),
    password: z.string()
        .min(1, "Password is required.")
})

export type LoginInput = z.infer<typeof loginSchema>
