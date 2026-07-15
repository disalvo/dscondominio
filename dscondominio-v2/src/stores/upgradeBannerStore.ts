import { create } from "zustand"

interface UpgradeBannerState {
  dismissed: boolean
  dismiss: () => void
}

export const useUpgradeBannerStore = create<UpgradeBannerState>()((set) => ({
  dismissed: false,
  dismiss: () => set({ dismissed: true }),
}))
