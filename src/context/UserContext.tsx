import React, { createContext, useMemo, useState } from "react";

type AuthTokenCtx = {
  token: string | null;
  setToken: (t: string | null) => void;
};

export const AuthTokenContext = createContext<AuthTokenCtx | null>(null);

export function AuthTokenProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => localStorage.getItem('anipiaToken'));

  const setToken = (t: string | null) => {
    setTokenState(t);
    if (t) localStorage.setItem('anipiaToken', t);
    else localStorage.removeItem('anipiaToken');
  };

  const value = useMemo(() => ({ token, setToken }), [token]);

  return <AuthTokenContext.Provider value={value}>{children}</AuthTokenContext.Provider>;
}
