import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export const getMyElectronicProxies = async (jujuNum: string) => {
    const res = await axios.get(`${BASE_URL}/v1/electronic-proxy`, {
        params: { jujuNum },
    });
    return res.data;
};

export const useMyElectronicProxyList = (jujuNum: string) =>
    useQuery({
        queryKey: ['myElectronicProxyList', jujuNum],
        queryFn: () => getMyElectronicProxies(jujuNum),
    });