import { useQuery } from "@tanstack/react-query";
import { getAgendaMeta, AgendaMeta } from "../api/agenda";

export const agendaMetaKey = (id: number) => ["agendaMeta", id] as const;

export function useAgendaMeta(agendaId?: number) {
  return useQuery<AgendaMeta>({
    queryKey: agendaMetaKey(agendaId as number),
    queryFn: () => getAgendaMeta(agendaId as number),
    enabled: !!agendaId,        // id 있을 때만 요청
    staleTime: 60_000,          // 1분 캐시
    retry: 1,
  });
}