import { writable } from 'svelte/store';
import { browser } from '$app/environment';
import type { User } from '@qae/shared';

interface AuthState {
  token: string | null;
  user: User | null;
}

const KEY = 'qae_auth';

function load(): AuthState {
  if (!browser) return { token: null, user: null };
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthState) : { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

function createAuth() {
  const { subscribe, set } = writable<AuthState>(load());

  function persist(state: AuthState) {
    if (browser) localStorage.setItem(KEY, JSON.stringify(state));
    set(state);
  }

  return {
    subscribe,
    setSession(token: string, user: User) {
      persist({ token, user });
    },
    logout() {
      if (browser) localStorage.removeItem(KEY);
      set({ token: null, user: null });
    },
  };
}

export const auth = createAuth();
