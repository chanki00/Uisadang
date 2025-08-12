import { useEffect, useState } from 'react';
import axiosInstance from './axiosInstance';
import AgendaItem from '../types/AgendaItem';

export const useAgendaList = (meetingId: number) => {
  const [agendas, setAgendas] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    axiosInstance.get(`/v1/agenda/meeting/${meetingId}`, { withCredentials: true })
      .then(res => setAgendas(res.data))
      .catch(() => setError('안건 목록을 불러오지 못했습니다.'))
      .finally(() => setLoading(false));
  }, [meetingId]);

  return { agendas, loading, error };
};
