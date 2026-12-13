"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

type SessionUser = { id: string; name: string; email: string; role: "CUSTOMER" | "ADMIN" };
type SessionState = {
  user: SessionUser | null;
  wishlist: Set<string>;
  loaded: boolean;
  refresh: () => Promise<void>;
  setInWishlist: (bookId: string, inList: boolean) => void;
};

const SessionContext = createContext<SessionState | null>(null);

/** Loads the signed-in user and wishlist on the client, so pages can stay cacheable. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user ?? null);
      setWishlist(new Set<string>(data.wishlist ?? []));
    } catch {
      setUser(null);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial session fetch
    refresh();
  }, [refresh]);

  const setInWishlist = useCallback((bookId: string, inList: boolean) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (inList) next.add(bookId);
      else next.delete(bookId);
      return next;
    });
  }, []);

  return (
    <SessionContext.Provider value={{ user, wishlist, loaded, refresh, setInWishlist }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
