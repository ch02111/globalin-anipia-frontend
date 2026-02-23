import { useContext, useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import { AuthTokenContext } from "@/context/UserContext";

type JwtPayload = {
  exp?: number;      // seconds
  sub?: string;
  role?: string;
  email_verified: boolean;
};

export function useUser() {
  const ctx = useContext(AuthTokenContext);
  if (!ctx) throw new Error("useUser must be used within <AuthTokenProvider />");

  const { token, setToken } = ctx;

  const user = useMemo(() => {
    if (!token) return null;

    try {
      const p = jwtDecode<JwtPayload>(token);

      if (p.exp && p.exp * 1000 <= Date.now()) {
        setToken(null);
        return null;
      }

      return {
        sub: p.sub,
        role: p.role,
        email_verified: p.email_verified,
      };
    } catch {
      setToken(null);
      return null;
    }
  }, [token, setToken]);

  return {
    token,
    user,
    isLoggedIn: !!user,
    setToken,
    logout: () => setToken(null),
  };
}
