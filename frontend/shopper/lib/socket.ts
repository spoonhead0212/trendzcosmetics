import { io } from "socket.io-client";


const API_URL = 
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://trendzcosmetics.onrender.com";

export const socket = io(API_URL!, {
  autoConnect: false,
});

// Why autoConnect: false?
// It means the connection won't start immediately when this file is imported. We'll decide when to connect from a React component using useEffect.

