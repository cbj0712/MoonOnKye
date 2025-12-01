const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:4000", "http://127.0.0.1:4000", "http://172.16.11.29:4000", "http://192.168.225.48:4000"],
        methods: ["GET", "POST"],
        credentials: true
    }
});

app.get('/', (_, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
    console.log(`[SYSTEM] 신규 사용자 연결 요청`);

    let currentRoom = null;

    const updateRoomUsers = (room) => {
        const sockets = io.sockets.adapter.rooms.get(room);

        if(!sockets) {
            io.to(room).emit('userList', []);
            console.log(`[SYSTEM] 채팅방 ${room}의 사용자는 존재하지 않습니다.`);
            return;
        }

        const users = Array.from(sockets).map((sid) => {
            const s = io.sockets.sockets.get(sid);
            return s?.nickname || null;
        }).filter(Boolean);

        io.to(room).emit('userList', users);
        console.log(`[SYSTEM] 채팅방 ${room}의 사용자 목록: ${users.join(', ')} `);
    };

    const leaveCurrentRoom = () => {
        if (currentRoom) {
            socket.leave(currentRoom);
            updateRoomUsers(currentRoom);
            currentRoom = null;
        }
    };

    socket.on('joinRoom', (name, room, ack) => {
        try {
            const nickname = String(name ?? '').trim();
            const nextRoom = String(room ?? '').trim();

            if (!nickname || !nextRoom) {
                ack?.({ok: false, msg: '이름/방이 올바르지 않습니다'});
                return;
            }

            if (currentRoom && currentRoom !== nextRoom) {
                leaveCurrentRoom();
            }

            socket.nickname = nickname;
            currentRoom = nextRoom;
            socket.join(currentRoom);

            console.log(`[SYSTEM] 채팅방 ${currentRoom}에 사용자 '${nickname}'님 입장`);

            io.to(currentRoom).emit('chatMessage', {
                name: 'SYSTEM',
                message: `[SYSTEM] ${nickname}님이 ${currentRoom}에 입장했습니다`,
                isSystem: true
            });

            updateRoomUsers(currentRoom);
            ack?.({ok: true});
        } catch (e) {
            console.error(`채팅방 입장 오류: ${e}`);
            ack?.({ok: false, msg: '서버 오류'});
        }
    }); 

    socket.on('chatMessage', (data) => {
        if (!currentRoom || !data || !data.text)
            return;

        const roomName = String(data.room ?? currentRoom);

        if (!socket.rooms.has(roomName))
            return;

        const payload = {
            text: String(data.text),
            sender: socket.nickname || '익명',
            room: roomName,
            time: data.time ?? Date.now(),
        };

        console.log(`[SYSTEM] 채팅방 ${payload.room}의 사용자 ${payload.sender}님의 메시지 수신: ${payload.text}`)
        socket.to(roomName).emit('chatMessage', payload);
    })

    socket.on('disconnecting', () => {
        const name = socket.nickname || '익명';

        if (currentRoom) {
            io.to(currentRoom).emit('chatMessage', {
                name: 'SYSTEM',
                message: `[SYSTEM] ${name}님이 ${currentRoom}에서 퇴장했습니다`,
                isSystem: true
            });
        }
    });

    socket.on('disconnect', () => {
        if (currentRoom) {
            updateRoomUsers(currentRoom);
            currentRoom = null;
        }
    });
});


const PORT = 3000;
const host = '192.168.225.48';
// const host = '172.16.11.30';

server.listen(PORT, host, () => {
    console.log(`서버 실행 완료: http://${host}:${PORT}`);
});