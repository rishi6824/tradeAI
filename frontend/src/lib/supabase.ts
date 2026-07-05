import { createClient } from '@supabase/supabase-js';

// Get keys from environment variables or use provided defaults for this specific project
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://htylakrrotdkjbzcxyrx.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_7C7mh2ZNT_-3KLthotH-4A_ihllUOcQ';

// Check if using the dummy placeholder URL
const isPlaceholder = supabaseUrl.includes('htylakrrotdkjbzcxyrx');

// Mock implementation of Supabase client for seamless local testing
class MockAuth {
  private listeners: Array<(_event: string, session: any) => void> = [];

  constructor() {
    // Listen to localStorage changes in case of cross-tab sync
    window.addEventListener('storage', (e) => {
      if (e.key === 'tradeai_mock_session') {
        const session = this.getSessionSync();
        this.trigger('SIGNED_IN', session);
      }
    });
  }

  private trigger(event: string, session: any) {
    this.listeners.forEach(cb => cb(event, session));
  }

  private getSessionSync() {
    const val = localStorage.getItem('tradeai_mock_session');
    return val ? JSON.parse(val) : null;
  }

  async getSession() {
    const session = this.getSessionSync();
    return { data: { session }, error: null };
  }

  onAuthStateChange(callback: (_event: string, session: any) => void) {
    this.listeners.push(callback);
    // Initial call
    const session = this.getSessionSync();
    callback('INITIAL_SESSION', session);
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
          }
        }
      }
    };
  }

  async signUp({ email, password }: any) {
    const users = JSON.parse(localStorage.getItem('tradeai_mock_users') || '[]');
    if (users.some((u: any) => u.email === email)) {
      return { data: { user: null }, error: { message: 'User already exists' } };
    }
    const newUser = { id: `mock-uuid-${Math.random().toString(36).substr(2, 9)}`, email, password };
    users.push(newUser);
    localStorage.setItem('tradeai_mock_users', JSON.stringify(users));
    return { data: { user: newUser }, error: null };
  }

  async signInWithPassword({ email, password }: any) {
    const users = JSON.parse(localStorage.getItem('tradeai_mock_users') || '[]');
    const user = users.find((u: any) => u.email === email && u.password === password);
    if (!user) {
      return { data: { session: null, user: null }, error: { message: 'Invalid login credentials' } };
    }
    const session = {
      access_token: 'mock-jwt-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'mock-refresh-token',
      user: { id: user.id, email: user.email }
    };
    localStorage.setItem('tradeai_mock_session', JSON.stringify(session));
    this.trigger('SIGNED_IN', session);
    return { data: { session, user: session.user }, error: null };
  }

  async signInWithOAuth({ provider }: any) {
    const email = `mock-${provider}-${Math.random().toString(36).substr(2, 5)}@example.com`;
    const user = { id: `mock-oauth-uuid-${Math.random().toString(36).substr(2, 9)}`, email };
    const session = {
      access_token: 'mock-oauth-token',
      token_type: 'bearer',
      expires_in: 3600,
      user
    };
    localStorage.setItem('tradeai_mock_session', JSON.stringify(session));
    this.trigger('SIGNED_IN', session);
    return { data: { session, user }, error: null };
  }

  async signOut() {
    localStorage.removeItem('tradeai_mock_session');
    this.trigger('SIGNED_OUT', null);
    return { error: null };
  }
}

const mockSupabase = {
  auth: new MockAuth(),
} as any;

export const supabase = isPlaceholder ? mockSupabase : createClient(supabaseUrl, supabaseAnonKey);

