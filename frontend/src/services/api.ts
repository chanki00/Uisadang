// src/services/api.ts
import axios from 'axios';

// src/services/api.ts
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
    // withCredentials: true, 백엔드 작업 후 사용예정
});


export default api;
