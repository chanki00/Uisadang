import React, { createContext, useContext, useMemo, useReducer } from 'react';
import type { PollStatus, PollEventPayload, PollStateResponse, VoteChoice } from './types';

interface PollState {
  agendaId: number | null;
  status: PollStatus;
  result: Record<string, any>;
}

const initialState: PollState = {
  agendaId: null,
  status: 'idle',
  result: {},
};

type Action =
  | { type: 'hydrate'; payload: PollStateResponse }
  | { type: 'start'; payload: { agendaId: number } }
  | { type: 'update'; payload: { result: Record<string, any> } }
  | { type: 'end' };

function reducer(state: PollState, action: Action): PollState {
  switch (action.type) {
    case 'hydrate':
      return {
        agendaId: action.payload.agendaId,
        status: action.payload.status,
        result: action.payload.result || {},
      };
    case 'start':
      return { ...state, agendaId: action.payload.agendaId, status: 'running' };
    case 'update':
      return { ...state, result: action.payload.result };
    case 'end':
      return { ...state, status: 'ended' };
    default:
      return state;
  }
}

const PollCtx = createContext<{
  state: PollState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function PollProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <PollCtx.Provider value={value}>{children}</PollCtx.Provider>;
}

export function usePoll() {
  const ctx = useContext(PollCtx);
  if (!ctx) throw new Error('usePoll must be used within PollProvider');
  return ctx;
}

export function applyIncomingEvent(dispatch: React.Dispatch<Action>, e: PollEventPayload) {
  if (e.type === 'start') dispatch({ type: 'start', payload: { agendaId: e.agendaId } });
  if (e.type === 'update') dispatch({ type: 'update', payload: { result: e.result } });
  if (e.type === 'end') dispatch({ type: 'end' });
}
