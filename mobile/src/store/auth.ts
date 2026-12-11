import { create } from 'zustand';

import { api, setSessionExpiredHandler, tokenStore } from '@/api/client';
import type { AuthResponse } from '@/api/types';
import { queryClient } from '@/lib/queryClient';

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthState = {
  status: Status;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    password: string;
    first_name?: string;
    consent: boolean;
  }) => Promise<void>;
  logout: () => Promise<void>;
  /** Local sign-out without calling the server (expired session, deleted account). */
  reset: () => Promise<void>;
};

export const useAuth = create<AuthState>((set, get) => ({
  status: 'loading',

  async bootstrap() {
    const tokens = await tokenStore.load();
    set({ status: tokens ? 'signedIn' : 'signedOut' });
  },

  async login(email, password) {
    const res = await api<AuthResponse>('/auth/login/', {
      method: 'POST',
      body: { email: email.trim(), password },
      auth: false,
    });
    await tokenStore.save(res);
    queryClient.clear();
    set({ status: 'signedIn' });
  },

  async register(input) {
    const res = await api<AuthResponse>('/auth/register/', {
      method: 'POST',
      body: { ...input, email: input.email.trim() },
      auth: false,
    });
    await tokenStore.save(res);
    queryClient.clear();
    set({ status: 'signedIn' });
  },

  async logout() {
    const refresh = tokenStore.refresh;
    try {
      if (refresh) await api('/auth/logout/', { method: 'POST', body: { refresh } });
    } catch {
      // Signing out locally is what matters; the token will expire anyway.
    }
    await get().reset();
  },

  async reset() {
    await tokenStore.clear();
    queryClient.clear();
    set({ status: 'signedOut' });
  },
}));

setSessionExpiredHandler(() => {
  queryClient.clear();
  useAuth.setState({ status: 'signedOut' });
});
