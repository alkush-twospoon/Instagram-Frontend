"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, Eye, EyeOff } from "lucide-react"

import { useAuthStore } from "@/store/auth-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

import { registerSchema } from "@/lib/validations/auth"

export default function RegisterPage() {
    const router = useRouter()
    const { register, isLoading, error, clearError } = useAuthStore()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

    function validate(): boolean {
        const result = registerSchema.safeParse({
            username: username.trim(),
            email: email.trim(),
            password: password,
        })

        if (!result.success) {
            const formattedErrors: Record<string, string> = {}
            result.error.issues.forEach((issue) => {
                const key = issue.path[0] as string
                // Keep only the first error for each field
                if (!formattedErrors[key]) {
                    formattedErrors[key] = issue.message
                }
            })
            setValidationErrors(formattedErrors)
            return false
        }

        setValidationErrors({})
        return true
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        clearError()

        if (!validate()) return

        const success = await register(username.trim(), email.trim(), password)
        if (success) {
            router.push("/")
        }
    }

    return (
        <div className="w-full max-w-sm space-y-4">
            {/* Main register card */}
            <Card>
                <CardHeader className="items-center text-center">
                    <CardTitle className="text-4xl font-bold tracking-tight">
                        Instagram
                    </CardTitle>
                    <CardDescription className="text-base text-muted-foreground">
                        Sign up to see photos and videos from your friends.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="register-form">
                        {/* Server error */}
                        {error && (
                            <div className="rounded-md bg-destructive/10 px-3 py-2 text-center text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        {/* Username */}
                        <div className="flex flex-col gap-2" data-group="field" data-disabled={isLoading}>
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                type="text"
                                placeholder="johndoe"
                                autoComplete="username"
                                value={username}
                                onChange={(e) => {
                                    setUsername(e.target.value)
                                    if (validationErrors.username) {
                                        setValidationErrors((prev) => ({ ...prev, username: "" }))
                                    }
                                }}
                                aria-invalid={!!validationErrors.username}
                                disabled={isLoading}
                            />
                            {validationErrors.username && (
                                <p className="text-xs text-destructive">{validationErrors.username}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-2" data-group="field" data-disabled={isLoading}>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value)
                                    if (validationErrors.email) {
                                        setValidationErrors((prev) => ({ ...prev, email: "" }))
                                    }
                                }}
                                aria-invalid={!!validationErrors.email}
                                disabled={isLoading}
                            />
                            {validationErrors.email && (
                                <p className="text-xs text-destructive">{validationErrors.email}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-2" data-group="field" data-disabled={isLoading}>
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value)
                                        if (validationErrors.password) {
                                            setValidationErrors((prev) => ({ ...prev, password: "" }))
                                        }
                                    }}
                                    aria-invalid={!!validationErrors.password}
                                    disabled={isLoading}
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                    disabled={isLoading}
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {validationErrors.password && (
                                <p className="text-xs text-destructive">{validationErrors.password}</p>
                            )}
                        </div>

                        {/* Submit */}
                        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    Creating account…
                                </>
                            ) : (
                                "Sign up"
                            )}
                        </Button>
                    </form>
                </CardContent>

                <CardFooter className="justify-center">
                    <p className="text-xs text-muted-foreground text-center leading-relaxed">
                        By signing up, you agree to our{" "}
                        <span className="font-semibold text-foreground">Terms</span>,{" "}
                        <span className="font-semibold text-foreground">Privacy Policy</span> and{" "}
                        <span className="font-semibold text-foreground">Cookies Policy</span>.
                    </p>
                </CardFooter>
            </Card>

            {/* Sign in link card */}
            <Card className="py-4">
                <CardContent className="text-center text-sm">
                    Have an account?{" "}
                    <Link
                        href="/signin"
                        className="font-semibold text-primary hover:underline"
                    >
                        Log in
                    </Link>
                </CardContent>
            </Card>
        </div>
    )
}
