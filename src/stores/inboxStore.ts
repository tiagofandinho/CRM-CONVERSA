import { create } from 'zustand'
import type { ChannelType } from '../types/channel'
import type { ConversationStatus } from '../types/conversation'

interface InboxStore {
  channelFilter: ChannelType | 'all'
  statusFilter: ConversationStatus | 'mine' | 'all'
  assigneeFilter: string | null
  sortBy: 'newest' | 'oldest' | 'sla_urgency'
  setChannelFilter: (v: ChannelType | 'all') => void
  setStatusFilter: (v: ConversationStatus | 'mine' | 'all') => void
  setAssigneeFilter: (id: string | null) => void
  setSortBy: (v: 'newest' | 'oldest' | 'sla_urgency') => void
}

export const useInboxStore = create<InboxStore>((set) => ({
  channelFilter: 'all',
  statusFilter: 'mine',
  assigneeFilter: null,
  sortBy: 'newest',
  setChannelFilter: (channelFilter) => set({ channelFilter }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  setSortBy: (sortBy) => set({ sortBy }),
}))
