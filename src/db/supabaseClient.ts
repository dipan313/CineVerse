import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UserProfile } from '../types/movie';

// Supabase project configurations
const SUPABASE_URL = 'https://mninixwduwlcrexfssmy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1uaW5peHdkdXdsY3JleGZzc215Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3NjgyMzksImV4cCI6MjEwMTM0NDIzOX0.ff4Ip3iMYhTAAiBR74xfaHVzLLdheSOvKTeAW3RDY60';

let supabaseInstance: SupabaseClient | null = null;

try {
  supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (err) {
  console.warn('Supabase client initialized with fallback mode', err);
}

export const supabase = supabaseInstance;

const AUTH_USER_KEY = 'cineverse_auth_user_v20';
const LOCAL_ACCOUNTS_KEY = 'cineverse_local_accounts_v1';
const PROFILE_META_PREFIX = 'cineverse_profile_meta_';

interface LocalAccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

/**
 * Generate a distinctive superhero/cinema user friend code
 */
export function generateFriendCode(name: string): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const prefix = name.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'CIN';
  return `#${prefix}-${randomNum}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic non-empty fallback for restricted non-secure contexts
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) - hash + input.charCodeAt(i)) | 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

function isNetworkFailure(error: unknown): boolean {
  if (!error) return false;
  const msg = typeof error === 'object' && error !== null && 'message' in error
    ? String((error as { message?: unknown }).message).toLowerCase()
    : String(error).toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    msg.includes('fetch')
  );
}

export class AuthService {
  private currentUser: UserProfile | null = null;
  private listeners: Array<(user: UserProfile | null) => void> = [];

  constructor() {
    this.currentUser = this.loadStoredUser();
  }

  private loadStoredUser(): UserProfile | null {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore parse errors
    }
    return null;
  }

  private getStoredProfileMeta(userId: string): Partial<UserProfile> | null {
    try {
      const raw = localStorage.getItem(`${PROFILE_META_PREFIX}${userId}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private saveProfileMeta(profile: UserProfile): void {
    try {
      localStorage.setItem(
        `${PROFILE_META_PREFIX}${profile.id}`,
        JSON.stringify({
          avatarUrl: profile.avatarUrl,
          friendCode: profile.friendCode,
          favoriteIndustry: profile.favoriteIndustry,
          displayName: profile.displayName,
          bio: profile.bio
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  private loadLocalAccounts(): Record<string, LocalAccountRecord> {
    try {
      const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  private saveLocalAccounts(accounts: Record<string, LocalAccountRecord>): void {
    try {
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage errors
    }
  }

  private buildProfile(
    id: string,
    email: string,
    displayName: string,
    isGuest: boolean = false
  ): UserProfile {
    const savedMeta = this.getStoredProfileMeta(id);
    const resolvedName = savedMeta?.displayName || displayName || email.split('@')[0];
    const profile: UserProfile = {
      id,
      email,
      username: email.split('@')[0],
      displayName: resolvedName,
      avatarUrl:
        savedMeta?.avatarUrl ||
        `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(resolvedName)}`,
      friendCode: savedMeta?.friendCode || generateFriendCode(resolvedName || 'CINE'),
      favoriteIndustry: savedMeta?.favoriteIndustry || 'all',
      bio: savedMeta?.bio,
      isGuest,
      createdAt: new Date().toISOString()
    };
    this.saveProfileMeta(profile);
    return profile;
  }

  private saveUser(user: UserProfile | null) {
    this.currentUser = user;
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      this.saveProfileMeta(user);
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
    this.listeners.forEach(cb => cb(this.currentUser));
  }

  public subscribe(cb: (user: UserProfile | null) => void): () => void {
    this.listeners.push(cb);
    cb(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== cb);
    };
  }

  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  public isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Supabase Sign Up with strict error handling; offline local store only on true network failure.
   */
  async signUp(email: string, password: string, displayName: string): Promise<{ user: UserProfile | null; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = displayName.trim();

    if (!normalizedEmail || !password || password.length < 6) {
      return { user: null, error: 'Please provide a valid email and a password of at least 6 characters.' };
    }

    let allowOfflineFallback = !supabase;

    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { display_name: cleanName }
          }
        });

        if (error) {
          if (isNetworkFailure(error)) {
            allowOfflineFallback = true;
          } else {
            return { user: null, error: error.message };
          }
        } else if (data?.user) {
          const profile = this.buildProfile(data.user.id, data.user.email || normalizedEmail, cleanName, false);
          this.saveUser(profile);
          return { user: profile };
        }
      } catch (e) {
        if (isNetworkFailure(e)) {
          allowOfflineFallback = true;
        } else {
          return { user: null, error: 'Authentication service failed. Please try again.' };
        }
      }
    }

    if (!allowOfflineFallback) {
      return { user: null, error: 'Unable to complete registration. Please try again.' };
    }

    const accounts = this.loadLocalAccounts();
    if (accounts[normalizedEmail]) {
      return { user: null, error: 'An offline account with this email already exists. Please sign in.' };
    }

    const id = 'usr_' + Date.now();
    const passwordHash = await hashPassword(password, normalizedEmail);
    accounts[normalizedEmail] = {
      id,
      email: normalizedEmail,
      passwordHash,
      displayName: cleanName || normalizedEmail.split('@')[0],
      createdAt: new Date().toISOString()
    };
    this.saveLocalAccounts(accounts);

    const profile = this.buildProfile(id, normalizedEmail, cleanName, false);
    this.saveUser(profile);
    return { user: profile };
  }

  /**
   * Supabase Sign In with strict credential validation; offline check only on true network failure.
   */
  async signIn(email: string, password: string): Promise<{ user: UserProfile | null; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { user: null, error: 'Email and password are required.' };
    }

    let allowOfflineFallback = !supabase;

    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password
        });

        if (error) {
          if (isNetworkFailure(error)) {
            allowOfflineFallback = true;
          } else {
            return { user: null, error: error.message };
          }
        } else if (data?.user) {
          const displayName = data.user.user_metadata?.display_name || normalizedEmail.split('@')[0];
          const profile = this.buildProfile(data.user.id, data.user.email || normalizedEmail, displayName, false);
          this.saveUser(profile);
          return { user: profile };
        }
      } catch (e) {
        if (isNetworkFailure(e)) {
          allowOfflineFallback = true;
        } else {
          return { user: null, error: 'Unable to sign in. Please check your credentials.' };
        }
      }
    }

    if (!allowOfflineFallback) {
      return { user: null, error: 'Invalid login credentials.' };
    }

    // Offline fallback: verify hashed password against locally registered accounts
    const accounts = this.loadLocalAccounts();
    const record = accounts[normalizedEmail];
    if (!record) {
      return { user: null, error: 'Offline mode: No local account found for this email. Create a new account or continue as Guest.' };
    }

    const candidateHash = await hashPassword(password, normalizedEmail);
    if (candidateHash !== record.passwordHash) {
      return { user: null, error: 'Invalid email or password.' };
    }

    const profile = this.buildProfile(record.id, record.email, record.displayName, false);
    this.saveUser(profile);
    return { user: profile };
  }

  /**
   * Guest Mode Access
   */
  public enterAsGuest(): UserProfile {
    const guestId = 'guest_' + Math.floor(1000 + Math.random() * 9000);
    const guestProfile: UserProfile = {
      id: guestId,
      email: 'guest@cineverse.io',
      username: 'CinemaExplorer',
      displayName: 'Cinema Explorer',
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${guestId}`,
      friendCode: generateFriendCode('EXP'),
      favoriteIndustry: 'all',
      isGuest: true,
      createdAt: new Date().toISOString()
    };
    this.saveUser(guestProfile);
    return guestProfile;
  }

  /**
   * Update Profile / Character Avatar
   */
  public updateUserAvatar(newAvatarUrl: string): UserProfile | null {
    if (!this.currentUser) return null;
    const updated: UserProfile = {
      ...this.currentUser,
      avatarUrl: newAvatarUrl
    };
    this.saveUser(updated);
    return updated;
  }

  public updateUserProfile(updates: Partial<UserProfile>): UserProfile | null {
    if (!this.currentUser) return null;
    const updated: UserProfile = {
      ...this.currentUser,
      ...updates
    };
    this.saveUser(updated);
    return updated;
  }

  /**
   * Sign Out
   */
  async signOut(): Promise<void> {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Offline fallback
    }
    this.saveUser(null);
  }
}

export const authService = new AuthService();
