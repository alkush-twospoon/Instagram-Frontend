"use client"

import { create } from "zustand"
import { get, patch, getToken } from "@/service/http"
import { ENDPOINTS } from "@/service/endpoint"
import type { ProfileData } from "@/components/profile/ProfileHeader"

/**
 * Decode the JWT payload to extract user_id (sub) without verifying the signature.
 * Signature verification happens on the backend for every protected request.
 */
function decodeTokenPayload(token: string): { sub: string; email: string } | null {
    try {
        const base64Payload = token.split('.')[1]
        return JSON.parse(atob(base64Payload))
    } catch {
        return null
    }
}

interface ProfileState {
    profile: ProfileData | null
    isLoading: boolean
    error: string | null
    hasFetched: boolean

    fetchProfile: () => Promise<void>
    updateProfile: (updates: Partial<ProfileData>) => Promise<void>
    updateProfileMock: (updates: Partial<ProfileData>) => void
    clear: () => void
}

export const useProfileStore = create<ProfileState>((set, stateGet) => ({
    profile: null,
    isLoading: false,
    error: null,
    hasFetched: false,

    fetchProfile: async () => {
        // Don't fetch again if we already have the data
        if (stateGet().hasFetched) return

        const token = getToken()
        if (!token) return

        const payload = decodeTokenPayload(token)
        if (!payload?.sub) return

        set({ isLoading: true, error: null })

        try {
            const data = await get<ProfileData>(ENDPOINTS.USERS.PROFILE(payload.sub))
            set({ profile: data, isLoading: false, hasFetched: true })
        } catch {
            set({ error: "Failed to load profile.", isLoading: false, hasFetched: true })
        }
    },

    updateProfile: async (updates: Partial<ProfileData>) => {
        set({ isLoading: true, error: null })
        try {
            // The backend returns the full ProfileResponse with CDN-formatted URLs
            const updatedProfile = await patch<ProfileData>(ENDPOINTS.USERS.UPDATE, updates)

            // Use the backend response (which has the CDN URL) instead of the raw updates
            set((state) => ({
                profile: state.profile ? { ...state.profile, ...updatedProfile } : updatedProfile,
                isLoading: false
            }))
        } catch (err: any) {
            set({ error: err?.response?.data?.error || "Failed to update profile", isLoading: false })
            throw err
        }
    },

    updateProfileMock: (updates: Partial<ProfileData>) => {
        set((state) => {
            if (!state.profile) return state;
            return {
                profile: {
                    ...state.profile,
                    ...updates,
                }
            };
        });
    },

    clear: () => set({ profile: null, isLoading: false, error: null, hasFetched: false }),
}))
