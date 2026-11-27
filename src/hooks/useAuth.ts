import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.warn("Stored auth session invalid, clearing local session:", error.message);
          supabase.auth.signOut({ scope: "local" }).catch(() => {});
          setSession(null);
        } else {
          setSession(data.session);
        }
      })
      .catch((err) => {
        console.warn("Supabase auth session fetch error, clearing local session:", err);
        supabase.auth.signOut({ scope: "local" }).catch(() => {});
        setSession(null);
      })
      .finally(() => {
        setLoading(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return { session, loading, signOut };
}
