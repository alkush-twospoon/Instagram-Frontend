"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { post } from "@/service/http"
import { setToken, removeToken } from "@/service/http"
import { ENDPOINTS } from "@/service/endpoint"
import { AxiosError } from "axios"

interface User {
    user_id: string
    username: string
    email: string
    token: string
}

interface AuthState {
    user: User | null
    isLoading: boolean
    error: string | null

    register: (username: string, email: string, password: string) => Promise<boolean>
    login: (email: string, password: string) => Promise<boolean>
    clearError: () => void
    logout: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isLoading: false,
            error: null,

            register: async (username: string, email: string, password: string) => {
                set({ isLoading: true, error: null })

                try {
                    const data = await post<User>(ENDPOINTS.AUTH.REGISTER, {
                        username,
                        email,
                        password,
                    })

                    setToken(data.token)
                    set({ user: data, isLoading: false, error: null })
                    return true
                } catch (err) {
                    let message = "Unable to connect to the server."

                    if (err instanceof AxiosError && err.response) {
                        message =
                            err.response.status === 409
                                ? "An account with this email already exists."
                                : err.response.data?.error || "Something went wrong. Please try again."
                    }

                    set({ error: message, isLoading: false })
                    return false
                }
            },

            clearError: () => set({ error: null }),

            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null })

                try {
                    const data = await post<User>(ENDPOINTS.AUTH.LOGIN, {
                        email,
                        password,
                    })

                    setToken(data.token)
                    set({ user: data, isLoading: false, error: null })
                    return true
                } catch (err) {
                    let message = "Unable to connect to the server."

                    if (err instanceof AxiosError && err.response) {
                        message = err.response.status === 401
                            ? "Invalid email or password."
                            : err.response.data?.error || "We couldn't log you in. Please try again."
                    }

                    set({ error: message, isLoading: false })
                    return false
                }
            },

            logout: () => {
                removeToken()
                set({ user: null })
            },
        }),
        {
            name: "auth-store",
            // Only persist the user object, not transient loading/error state
            partialize: (state) => ({ user: state.user }),
        }
    )
)

