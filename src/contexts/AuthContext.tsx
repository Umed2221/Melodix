import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const normalizeAuthCallbackUrl = (nextSession: Session | null) => {
      const url = new URL(window.location.href);
      const hasAuthSearch =
        url.searchParams.has('code') ||
        url.searchParams.has('error') ||
        url.searchParams.has('error_description') ||
        url.searchParams.has('auth-callback');
      const hasAuthHashPayload = /^#(access_token|refresh_token|error|error_description|type)=/i.test(window.location.hash);

      if (!hasAuthSearch && !hasAuthHashPayload) return;

      const nextHash = nextSession?.user ? '#/profile' : '#/auth?mode=login';
      window.history.replaceState({}, document.title, `${url.pathname}${nextHash}`);
    };

    const ensureProfileExists = async (nextUser: User | null) => {
      if (!nextUser) return;

      await supabase.from('profiles').upsert(
        {
          user_id: nextUser.id,
          display_name: nextUser.user_metadata?.full_name || nextUser.email?.split('@')[0] || null,
          username: nextUser.user_metadata?.user_name || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      );
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      normalizeAuthCallbackUrl(session);
      void ensureProfileExists(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      normalizeAuthCallbackUrl(session);
      void ensureProfileExists(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
