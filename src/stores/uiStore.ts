import { create } from 'zustand'

interface UIStore {
  isSidebarCollapsed: boolean
  activeConversationId: string | null
  openModal: string | null
  modalPayload: unknown
  toggleSidebar: () => void
  setActiveConversation: (id: string | null) => void
  openModalWith: (name: string, payload?: unknown) => void
  closeModal: () => void
}

export const useUIStore = create<UIStore>((set) => ({
  isSidebarCollapsed: false,
  activeConversationId: null,
  openModal: null,
  modalPayload: null,
  toggleSidebar: () => set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),
  setActiveConversation: (id) => set({ activeConversationId: id }),
  openModalWith: (name, payload = null) => set({ openModal: name, modalPayload: payload }),
  closeModal: () => set({ openModal: null, modalPayload: null }),
}))
