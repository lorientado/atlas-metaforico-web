"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { Role } from "@/features/atlas/types";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";

type Profile = {
  id: string;
  full_name: string;
  role: Role;
};

type SignUpInput = {
  email: string;
  password: string;
  fullName: string;
  role: Role;
};

type AuthContextValue = {
  authReady: boolean;
  configured: boolean;
  loading: boolean;
  profile: Profile | null;
  session: Session | null;
  user: User | null;
  error: string | null;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ error: string | null }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadProfile(userId: string) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Profile | null;
}

async function upsertProfile(userId: string, fullName: string, role: Role) {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return;
  }

  const { error } = await supabase.from("profiles").upsert(
    {
      id: userId,
      full_name: fullName,
      role,
    },
    { onConflict: "id" },
  );

  if (error) {
    throw error;
  }
}

async function ensureProfile(user: User) {
  const existing = await loadProfile(user.id);
  if (existing) {
    return existing;
  }

  const fullName =
    typeof user.user_metadata.full_name === "string" &&
    user.user_metadata.full_name.trim().length > 0
      ? user.user_metadata.full_name.trim()
      : user.email ?? "Usuario";
  const role = user.user_metadata.role === "teacher" ? "teacher" : "student";

  await upsertProfile(user.id, fullName, role);
  return {
    id: user.id,
    full_name: fullName,
    role,
  } satisfies Profile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!configured) {
      setProfile(null);
      return;
    }
    if (!user) {
      setProfile(null);
      return;
    }

    try {
      const nextProfile = await ensureProfile(user);
      setProfile(nextProfile);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Erro cargando o perfil.");
    }
  }, [configured, user]);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      setAuthReady(true);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      setAuthReady(true);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (!mounted) {
        return;
      }
      if (sessionError) {
        setError(sessionError.message);
      }
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        const nextProfile = await ensureProfile(data.session.user);
        setProfile(nextProfile);
      }
      setLoading(false);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!mounted) {
        return;
      }
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        try {
          const nextProfile = await ensureProfile(nextSession.user);
          setProfile(nextProfile);
        } catch (nextError) {
          setError(nextError instanceof Error ? nextError.message : "Erro cargando o perfil.");
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured, refreshProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      authReady,
      configured,
      loading,
      profile,
      session,
      user,
      error,
      refreshProfile,
      async signIn(email, password) {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          return { error: "Configura Supabase antes de iniciar sesión." };
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          return { error: signInError.message };
        }

        return { error: null };
      },
      async signOut() {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          return;
        }
        await supabase.auth.signOut();
      },
      async signUp(input) {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) {
          return { error: "Configura Supabase antes de crear contas." };
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: input.email,
          password: input.password,
          options: {
            data: {
              full_name: input.fullName,
              role: input.role,
            },
          },
        });

        if (signUpError) {
          return { error: signUpError.message };
        }

        if (data.user) {
          await upsertProfile(data.user.id, input.fullName, input.role);
          setProfile({
            id: data.user.id,
            full_name: input.fullName,
            role: input.role,
          });
        }

        return { error: null };
      },
    }),
    [authReady, configured, error, loading, profile, refreshProfile, session, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }
  return context;
}
