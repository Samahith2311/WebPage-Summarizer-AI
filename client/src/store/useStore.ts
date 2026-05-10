import { create } from 'zustand';
import { SummaryStyle, UserHistory } from '../../../shared/types';

interface AppState {
  apiKey: string | null;
  theme: 'light' | 'dark' | 'system';
  history: UserHistory[];
  preferredStyle: SummaryStyle;
  summaryLength: number;
  
  setApiKey: (key: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  addToHistory: (item: UserHistory) => void;
  setPreferredStyle: (style: SummaryStyle) => void;
  setSummaryLength: (length: number) => void;
  loadFromStorage: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  apiKey: null,
  theme: 'system',
  history: [],
  preferredStyle: 'short',
  summaryLength: 50,

  setApiKey: (apiKey) => {
    set({ apiKey });
    chrome.storage.local.set({ apiKey });
  },

  setTheme: (theme) => {
    set({ theme });
    chrome.storage.local.set({ theme });
  },

  addToHistory: (item) => {
    const newHistory = [item, ...get().history.slice(0, 49)]; // Keep last 50
    set({ history: newHistory });
    chrome.storage.local.set({ history: newHistory });
  },

  setPreferredStyle: (preferredStyle) => {
    set({ preferredStyle });
    chrome.storage.local.set({ preferredStyle });
  },

  setSummaryLength: (summaryLength) => {
    set({ summaryLength });
    chrome.storage.local.set({ summaryLength });
  },

  loadFromStorage: async () => {
    const data = await chrome.storage.local.get(['apiKey', 'theme', 'history', 'preferredStyle', 'summaryLength']);
    set({
      apiKey: (data.apiKey as string) || null,
      theme: (data.theme as 'light' | 'dark' | 'system') || 'system',
      history: (data.history as UserHistory[]) || [],
      preferredStyle: (data.preferredStyle as SummaryStyle) || 'short',
      summaryLength: (data.summaryLength as number) || 50,
    });
  }
}));
