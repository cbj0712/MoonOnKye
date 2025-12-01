import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';

// const SOCKET_OUTER_URL = "http://192.168.225.48:3000";

const SOCKET_URL = "http://192.168.225.48:3000";

export default function useSocket(roomName, nickname, enabled=true)  {
    const [isConnected, setIsConnected] = useState(false);
    const [messages, setMessages] = useState([]);

    const socket = useMemo(
        () => io (
            SOCKET_URL,
            {
                autoConnect: false,
                withCredentials: true,
                transports: ['websocket', 'polling'],
            }
        ),
        []
    );

    const joinedRef = useRef(false);

    useEffect(() => {
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);
        const onChatMessage = (data) => setMessages((prev) => [...prev, data]);

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('chatMessage', onChatMessage);

        return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
        socket.off('chatMessage', onChatMessage);
        };
    }, [socket]);

    useEffect(() => {
        const ready = enabled && !!roomName?.trim() && !!nickname?.trim();

        if (!ready) {
            if (socket.connected) 
                socket.disconnect();

            joinedRef.current = false;
            return;
        }

        if (!socket.connected)
            socket.connect();

        if (!joinedRef.current) {
            socket.emit('joinRoom', nickname.trim(), roomName.trim(), (res) => {
                if (res?.ok) {
                    joinedRef.current = true;
                } else {
                    console.error(`[SYSTEM] 채팅방 접속 실패: ${res?.msg}`);
                }
            });
        }

        return () => {
            if (socket.connected) {
                socket.disconnect();
            }
            joinedRef.current = false;
        };
    }, [socket, roomName, nickname, enabled]);

    const sendMessage = (text) => {
        if (!socket.connected) {
            console.warn('[SOCKET 서버 연결] 서버 연결되지 않았습니다. 메시지 전송을 실패했습니다');
            return;
        }

        const clean = String(text || '').trim();

        if (!clean) {
            console.warn('[SYSTEM] 전송할 메시지 텍스트가 없습니다.');
            return;
        }

        const payload = {
            text: clean,
            sender: nickname,
            room: roomName,
            time: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, payload]);
        socket.emit('chatMessage', payload);
    };

    return {
        isConnected,
        messages,
        sendMessage,
    };
};