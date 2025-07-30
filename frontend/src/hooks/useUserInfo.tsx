// src/hooks/useUserInfo.ts
import { useEffect, useState } from 'react';
import axios from 'axios';

interface UserInfo {
    name: string;
    email: string;
}

const useUserInfo = () => {
    const [user, setUser] = useState<UserInfo | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get('http://localhost:8080/api/user/me', {
                    withCredentials: true, // ✅ 쿠키 기반 인증
                });
                setUser(res.data);
            } catch (err) {
                console.error('로그인 정보를 불러오지 못했습니다.', err);
                setUser(null);
            }
        };

        fetchUser();
    }, []);

    return user;
};

export default useUserInfo;
