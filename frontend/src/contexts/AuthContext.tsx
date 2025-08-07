import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosInstance from '../hooks/axiosInstance';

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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const fetchUser = async () => {
        try {
            const res = await axiosInstance.get('/v1/member/me');
            setUser(res.data); // 전체 유저 정보 저장
            setIsLoggedIn(true);
        } catch (err) {
            setUser(null);
            setIsLoggedIn(false);
        }
    };

    const logout = async () => {
        try {
            await axiosInstance.post('/v1/member/logout');
        } catch (err) {
            console.error('로그아웃 실패:', err);
        } finally {
            setUser(null);
            setIsLoggedIn(false);
        }
    };


    useEffect(() => {
        fetchUser();
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoggedIn, logout, setUser, setIsLoggedIn }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth는 AuthProvider 내에서 사용되어야 합니다.');
    return context;
};
