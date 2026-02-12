import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  tokenId: string | null;
  signature: string | null;
  username: string | null;
  displayName: string | null;
  email: string | null;
  password: string | null;
  publicKeyJwk: JsonWebKey | null;
  encryptedPrivateKey: {
    ciphertext: string;
    iv: string;
    salt: string;
  } | null;
  fingerprint: string | null;
  privateKey: CryptoKey | null;
  trustScore: number;
  isAuthenticated: boolean;

  // Actions
  setCredentials: (
    tokenId: string,
    signature: string,
    username: string,
    email: string,
    password: string,
    displayName?: string
  ) => void;
  setTrustScore: (score: number) => void;
  setDisplayName: (displayName: string | null) => void;
  setIdentityKeys: (
    publicKeyJwk: JsonWebKey,
    encryptedPrivateKey: { ciphertext: string; iv: string; salt: string },
    fingerprint: string
  ) => void;
  setPrivateKey: (privateKey: CryptoKey | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      tokenId: null,
      signature: null,
      username: null,
      displayName: null,
      email: null,
      password: null,
      publicKeyJwk: null,
      encryptedPrivateKey: null,
      fingerprint: null,
      privateKey: null,
      trustScore: 2.5,
      isAuthenticated: false,

      setCredentials: (tokenId, signature, username, email, password, displayName) =>
        set({
          tokenId,
          signature,
          username,
          displayName: displayName || null,
          email,
          password,
          isAuthenticated: true,
        }),

      setTrustScore: (score) =>
        set({ trustScore: score }),

      setDisplayName: (displayName) =>
        set({ displayName }),

      setIdentityKeys: (publicKeyJwk, encryptedPrivateKey, fingerprint) =>
        set({ publicKeyJwk, encryptedPrivateKey, fingerprint }),

      setPrivateKey: (privateKey) =>
        set({ privateKey }),

      logout: () =>
        set({
          tokenId: null,
          signature: null,
          username: null,
          displayName: null,
          email: null,
          password: null,
          publicKeyJwk: null,
          encryptedPrivateKey: null,
          fingerprint: null,
          privateKey: null,
          trustScore: 2.5,
          isAuthenticated: false,
        }),
    }),
    {
      name: 'unitea-auth',
      partialize: (state) => ({
        tokenId: state.tokenId,
        signature: state.signature,
        username: state.username,
        displayName: state.displayName,
        email: state.email,
        password: state.password,
        publicKeyJwk: state.publicKeyJwk,
        encryptedPrivateKey: state.encryptedPrivateKey,
        fingerprint: state.fingerprint,
        trustScore: state.trustScore,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// UI State
interface UIState {
  isSidebarOpen: boolean;
  activeTab: 'feed' | 'create' | 'profile' | 'admin';
  lastActivityTimestamp: number;
  toggleSidebar: () => void;
  setActiveTab: (tab: 'feed' | 'create' | 'profile' | 'admin') => void;
  markActivity: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: false,
  activeTab: 'feed',
  lastActivityTimestamp: Date.now(),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  markActivity: () => set({ lastActivityTimestamp: Date.now() }),
}));
