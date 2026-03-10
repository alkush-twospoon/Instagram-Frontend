import axios, { type AxiosRequestConfig } from "axios"
import { env } from "@/config/env"

// ---------- Token helpers ----------

const TOKEN_KEY = "auth_token"

export function getToken(): string | null {
    if (typeof window === "undefined") return null
    return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token)
}

export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY)
}

// ---------- Axios instance ----------

const api = axios.create({
    baseURL: env.API_URL,
    headers: { "Content-Type": "application/json" },
})

// Attach the bearer token to every request automatically
api.interceptors.request.use((config) => {
    const token = getToken()
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// ---------- HTTP methods ----------

export async function get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const res = await api.get<T>(url, config)
    return res.data
}

export async function post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const res = await api.post<T>(url, data, config)
    return res.data
}

export async function put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const res = await api.put<T>(url, data, config)
    return res.data
}

export async function patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const res = await api.patch<T>(url, data, config)
    return res.data
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const res = await api.delete<T>(url, config)
    return res.data
}

export default api
