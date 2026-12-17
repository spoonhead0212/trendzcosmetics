import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

export const socketConnection = (server: HTTPServer): void => {
    // Attach Socket.IO to that HTTP server
    const io = new SocketIOServer(server, {
        cors: {
            origin: [
                "https://trendzcosmetics-7t6i.vercel.app",
                "https://trendzcosmetics.vercel.app",
            ],
            credentials: true,
        },
    });
    

    let onlineUsers = 0;

    // Listen for connections
    io.on('connection', (socket: Socket) => {
        console.log('A user connected:', socket.id);

        onlineUsers++;
        io.emit('onlineUsers', onlineUsers);

        socket.on('disconnect', () => {
            console.log('A user disconnected:', socket.id);
            onlineUsers--;
            io.emit('onlineUsers', onlineUsers);
        });
    });
};