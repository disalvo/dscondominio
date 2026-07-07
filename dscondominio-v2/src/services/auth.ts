import { useAuthStore } from "../stores/authStore";

export const authService = {
  login: async (_email: string, _senha: string, _unidade?: number) => {
    const store = useAuthStore.getState()
    return store.login(_email, _senha, _unidade)
  },

  logout: () => {
    useAuthStore.getState().logout()
    window.location.href = "/signin"
  },

  isAuthenticated: () => {
    return useAuthStore.getState().isAuthenticated
  },

  getUser: () => {
    return useAuthStore.getState().user
  },
}
