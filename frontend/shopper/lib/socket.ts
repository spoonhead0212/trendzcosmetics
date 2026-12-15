import { io } from "socket.io-client";

export const socket = io("http://localhost:8000", {
  autoConnect: false,
});

// Why autoConnect: false?
// It means the connection won't start immediately when this file is imported. We'll decide when to connect from a React component using useEffect.

