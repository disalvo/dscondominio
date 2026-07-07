import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import { create } from 'zustand'
import api from "../services/api"

export interface User {
  id: number
  nome: string
  email: string
  perfil: string
  unidade?: string
  bloco?: string
  condominio_id?: number
  condominioId?: number
  condominio_nome?: string
  condominioNome?: string
}

interface LoginResult {
  success: true
  user: User & { api_token: string }
}

interface UnitSelectionResult {
  requiresUnitSelection: true
  unidades: { id: number; unidade: string; bloco?: string }[]
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, senha: string, unidade?: number) => Promise<LoginResult | UnitSelectionResult>
  setAuth: (user: User, token: string) => void
  logout: () => void
  setUser: (user: User) => void
}

const legacySync = {
  getItem: (name: string) => {
    const stored = localStorage.getItem(name)
    if (stored) return stored
    const token = localStorage.getItem("api_token")
    const userStr = localStorage.getItem("user")
    if (token || userStr) {
      return JSON.stringify({
        state: {
          token: token || null,
          user: userStr ? JSON.parse(userStr) : null,
          isAuthenticated: !!token,
          isLoading: false,
        },
        version: 0,
      })
    }
    return null
  },
  setItem: (name: string, value: string) => {
    localStorage.setItem(name, value)
    const parsed = JSON.parse(value)
    if (parsed.state) {
      if (parsed.state.token) {
        localStorage.setItem("api_token", parsed.state.token)
      } else {
        localStorage.removeItem("api_token")
      }
      if (parsed.state.user) {
        localStorage.setItem("user", JSON.stringify(parsed.state.user))
      } else {
        localStorage.removeItem("user")
      }
    }
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name)
    localStorage.removeItem("api_token")
    localStorage.removeItem("user")
  },
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: async (email: string, senha: string, unidade?: number) => {
        set({ isLoading: true })
        try {
          const payload: any = { email, senha }
          if (unidade) payload.unidade = unidade

          const response = await api.post("/v1/login", payload)

          if (response.data.error) {
            throw new Error(response.data.msg)
          }

          if (response.data.unidades) {
            set({ isLoading: false })
            return { requiresUnitSelection: true, unidades: response.data.unidades }
          }

          if (response.data && response.data.api_token) {
            const { api_token, ...userData } = response.data
            const user = userData as User
            set({
              user,
              token: api_token,
              isAuthenticated: true,
              isLoading: false,
            })
            return { success: true, user: response.data }
          }

          throw new Error("Invalid credentials")
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },
      logout: () => {
        localStorage.removeItem('api_token')
        localStorage.removeItem('user')
        set({ user: null, token: null, isAuthenticated: false })
      },
      setUser: (user: User) => {
        set({ user })
      },
      setAuth: (user, token) => {
        localStorage.setItem('api_token', token)
        localStorage.setItem('user', JSON.stringify(user))
        set({ user, token, isAuthenticated: true })
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => legacySync),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
