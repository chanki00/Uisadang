// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../hooks/axiosInstance";

interface User {
  id: number;
  uuid: string;
  name: string;
  email: string;
  provider: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  logout: () => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const BYPASS = import.meta.env.VITE_AUTH_BYPASS === "true";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ✅ 개발모드 우회: 더미 유저로 로그인 처리
  useEffect(() => {
    if (BYPASS) {
      const mock: User = {
        id: 1,
        uuid: "dev-mock-uuid",
        name: "개발자(로컬)",
        email: "dev@local.test",
        provider: "local-bypass",
        createdAt: new Date().toISOString(),
      };
      setUser(mock);
      setIsLoggedIn(true);
      // 토큰이 필요한 인터셉터/백엔드가 있다면 임시 토큰도 심어둠
      localStorage.setItem("accessToken", "dev-bypass-token");
      return;
    }

    // 🔐 실제 모드: 배포 백엔드의 세션/토큰으로 유저 조회
    (async () => {
      try {
        const { data } = await axiosInstance.get("/v1/auth/me");
        setUser(data);
        setIsLoggedIn(true);
      } catch {
        setUser(null);
        setIsLoggedIn(false);
      }
    })();
  }, []);

  const logout = () => {
    // 개발 우회일 때도 UI만 정리하고, 새로고침하면 다시 더미 로그인됨
    localStorage.removeItem("accessToken");
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn, logout, setUser, setIsLoggedIn }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth는 AuthProvider 내에서 사용되어야 합니다.");
  return ctx;
};
