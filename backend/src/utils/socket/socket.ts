import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

export const socketConnection = (server: HTTPServer): void => {
    // Attach Socket.IO to that HTTP server
    console.log(process.env.FRONTEND_URL!);
    
    const io = new SocketIOServer(server, {
        cors: {
            origin: [
                process.env.FRONTEND_URL!,
                "https://trendzcosmetics-7t6i.vercel.app",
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