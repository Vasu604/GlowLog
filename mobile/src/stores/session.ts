import { create } from 'zustand';
import { deleteSecureItem, getSecureItem, setSecureItem } from '../lib/secureStorage';

interface SessionState {
  accessToken: string | null;
  refreshToken: string | null;
  hydrated: boolean;
  setTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  clear: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useSession = create<SessionState>((set) => ({
  accessToken: null,
  refreshToken: null,
  hydrated: false,
  setTokens: async (accessToken, refreshToken) => {
    await setSecureItem('glowlog.access', accessToken);
    await setSecureItem('glowlog.refresh', refreshToken);
    set({ accessToken, refreshToken });
  },
  clear: async () => {
    await deleteSecureItem('glowlog.access');
    await deleteSecureItem('glowlog.refresh');
    set({ accessToken: null, refreshToken: null });
  },
  hydrate: async () => {
    const accessToken = await getSecureItem('glowlog.access');
    const refreshToken = await getSecureItem('glowlog.refresh');
    set({ accessToken, refreshToken, hydrated: true });
  },
}));
