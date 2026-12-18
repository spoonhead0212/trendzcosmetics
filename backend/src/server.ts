import dotenv from 'dotenv';
dotenv.config({ path: '../config.env' });
import app from './app'
import { createServer } from 'node:http';
import { connectDB } from './config/db';
import { socketConnection } from './utils/socket/socket';

process.on('uncaughtException', (err: any) => {
    console.log('UNCAUGHT EXCEPTION 💥');
    console.log(err.name, err.message);
    process.exit(1);
});

connectDB();

// Create an HTTP server using your Express app
const server = createServer(app)

// Attach Socket.IO to that HTTP server
socketConnection(server)

const PORT = process.env.PORT || 8080
server.listen(PORT, () => {
    console.log(`listening on port ${PORT} 🚀`)
})

process.on('unhandledRejection', (err: any) => {
    console.log('UNHANDLED REJECTION 💥')
    console.log(err.name, err.message)
    server.close(() => {
        process.exit(1)
    })
})

