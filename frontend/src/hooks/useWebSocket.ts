import { useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { setRoomState, setConnected } from '../store/roomSlice';

export const useWebSocket = (roomId: string | null) => {
    const dispatch = useDispatch();
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!roomId) return;

        // Connect to WebSocket
        const ws = new WebSocket(`ws://localhost:8000/api/ws/${roomId}`);
        socketRef.current = ws;

        ws.onopen = () => {
            console.log('Connected to WebSocket');
            dispatch(setConnected(true));
        };

        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                if (typeof message === 'object' && message.code !== undefined && message.authorTags !== undefined) {
                    dispatch(setRoomState(message));
                }
            } catch (e) {
                console.error("Failed to parse WS message", e);
            }
        };

        ws.onclose = () => {
            console.log('Disconnected from WebSocket');
            dispatch(setConnected(false));
        };

        return () => {
            ws.close();
        };
    }, [roomId, dispatch]);

    const sendMessage = useCallback((data: { code: string, authorTags: string[] }) => {
        if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
            socketRef.current.send(JSON.stringify(data));
        }
    }, []);

    return { sendMessage };
};
