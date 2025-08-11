import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';

type Handlers = {
    onUpdate?: (result: Record<string, string>) => void;
    onStarted?: () => void;
    onEnded?: () => void;
};

export function usePollSocket(
    agendaId: number,
    { onUpdate, onStarted, onEnded }: Handlers
) {
    const subsRef = useRef<StompSubscription[]>([]);

    useEffect(() => {
        const sock = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => sock as any,
            reconnectDelay: 3000,
            debug: () => {},
            onConnect: () => {
                const safeParse = (msg: IMessage) => {
                    try { return JSON.parse(msg.body); } catch { return null; }
                };

                const subUpdate = client.subscribe('/vote/update', (msg) => {
                    const payload = safeParse(msg);
                    if (!payload) return;
                    if (payload.agendaId === agendaId) onUpdate?.(payload.result);
                });

                const subStarted = client.subscribe('/vote/start', (msg) => {
                    const payload = safeParse(msg);
                    if (!payload) return;
                    if (payload.agendaId === agendaId) onStarted?.();
                });

                const subEnded = client.subscribe('/vote/end', (msg) => {
                    const payload = safeParse(msg);
                    if (!payload) return;
                    if (payload.agendaId === agendaId) onEnded?.();
                });

                subsRef.current = [subUpdate, subStarted, subEnded];
            },
        });

        client.activate();

        return () => {
            if (sock.readyState === 1) { // <-- This is important
                sock.close();
            }
            subsRef.current.forEach((s) => {
                try { s.unsubscribe(); } catch {}
            });
            subsRef.current = [];
            void client.deactivate();
        };
    }, [agendaId, onUpdate, onStarted, onEnded]);
}
