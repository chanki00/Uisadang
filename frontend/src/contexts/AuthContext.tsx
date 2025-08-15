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
  role?: 'USER' | 'ADMIN' | string;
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

  useEffect(() => {
    if (BYPASS) {
      // 개발모드 우회: 더미 유저 세팅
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
      localStorage.setItem("accessToken", "dev-bypass-token");
      return;
    }

    // 예전 코드와 동일한 동작
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get("/v1/member/me");
        setUser(res.data);
        setIsLoggedIn(true);
      } catch (err) {
        setUser(null);
        setIsLoggedIn(false);
      }
    };
    fetchUser();
  }, []);

  const logout = async () => {
    if (BYPASS) {
      // 우회 모드일 때는 그냥 상태만 초기화
      localStorage.removeItem("accessToken");
      setUser(null);
      setIsLoggedIn(false);
      return;
    }

    try {
      // 쿠키 세션 쓰는 경우: withCredentials가 반드시 살아있어야 함
      await axiosInstance.post(
        "/v1/member/logout",
        {},
        { withCredentials: true }
      );
    } catch (err) {
      console.error("로그아웃 실패:", err);
    } finally {
      // ✅ 로컬 저장 토큰/헤더 제거 (JWT 쓰는 경우 방어적으로 제거)
      localStorage.removeItem("accessToken");
      try {
        delete (axiosInstance.defaults.headers as any).common?.Authorization;
      } catch {}

      setUser(null);
      setIsLoggedIn(false);

      // ✅ 메모리 상태/쿼리 캐시 초기화를 위해 하드 리로드 추천
      window.location.replace("/login"); // 또는 '/': 프로젝트 정책에 맞춰 변경
    }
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
