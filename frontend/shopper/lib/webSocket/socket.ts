import { io } from "socket.io-client";


const API_URL = 
  process.env.NEXT_PUBLIC_BACKEND_URL 
  // ||
  // "https://trendzcosmetics.onrender.com";

export const socket = io(API_URL!, {
  autoConnect: false,
});


