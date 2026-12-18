"use client";

import { useEffect } from "react";
import { socket } from "@/lib/webSocket/socket";

export default function SocketConnection() {
  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}