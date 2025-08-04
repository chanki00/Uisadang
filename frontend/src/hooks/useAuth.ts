import { useEffect, useState } from 'react';
import axios from 'axios';
import { User } from '../types';

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await axios.get<User>(
                    `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/member`,
                    { withCredentials: true } // 쿠키 자동 전송
                );
                setUser(res.data);
            } catch (err) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    return { user, loading };
};
