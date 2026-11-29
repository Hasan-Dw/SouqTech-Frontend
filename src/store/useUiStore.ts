import { create } from 'zustand'

interface UiState {
  searchOpen: boolean
  menuOpen: boolean
  setSearchOpen: (open: boolean) => void
  setMenuOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  searchOpen: false,
  menuOpen: false,
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
}))
