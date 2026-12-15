"use client";

import { useEffect } from "react";
import { socket } from "@/lib/socket";

export default function SocketConnection() {
  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}