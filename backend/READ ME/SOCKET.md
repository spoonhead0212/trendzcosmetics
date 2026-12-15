# Building a Live Online-User Counter with Socket.IO

## Project overview

**Goal:** Display the number of visitors currently connected to the website in the admin dashboard, updating automatically without refreshing the page.

**Technologies:**
- Next.js — frontend (port `3000`)
- Express + TypeScript — backend (port `8000`)
- Socket.IO — real-time communication
- React `useEffect` and `useState` — frontend connection and UI state

## Step 1: Install Socket.IO in the Express backend

Open the Express backend terminal and run:

```bash
npm install socket.io
```

**Why?**

Socket.IO allows the Express server to send updates to connected browsers in real time instead of waiting for another API request.

## Step 2: Create an HTTP server in `server.ts`

We used Node.js's `createServer` to create an HTTP server from the existing Express app.

```ts
import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./app"; // Use your actual import path

const server = createServer(app);
```

**Why?**

Express handles our existing API routes. Socket.IO needs an HTTP server to attach to, so both can work together on port `8000`.

Keep the existing middleware, routes, and API CORS configuration in `app.ts`.

## Step 3: Attach Socket.IO to the HTTP server

In `server.ts`, after creating the HTTP server, we configured Socket.IO:

```ts
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
  },
});
```

**Why?**

Our Next.js frontend runs on port `3000`, while Express runs on port `8000`. This configures Socket.IO to accept cross-origin connections from the frontend.

Socket.IO's CORS configuration is separate from the Express API's existing CORS configuration.

## Step 4: Listen for connections and disconnections

We added a listener in `server.ts`:

```ts
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});
```

**How it works:**

- `io.on("connection")` runs when a browser establishes a Socket.IO connection.
- `socket` represents that particular connection.
- `socket.id` identifies that connection.
- `socket.on("disconnect")` runs when the connection closes.

Refreshing the browser usually creates a new connection after the previous one disconnects.

## Step 5: Install the Socket.IO client in Next.js

Open the Next.js frontend terminal and run:

```bash
npm install socket.io-client
```

**Why?**

The backend's `socket.io` package creates the Socket.IO server. The frontend's `socket.io-client` package lets the browser connect to that server.

## Step 6: Create the socket connection file

We created `src/socket.ts`:

```ts
import { io } from "socket.io-client";

export const socket = io("http://localhost:8000", {
  autoConnect: false,
});
```

**Why?**

This creates and exports a reusable socket instance that different frontend components can import.

`autoConnect: false` prevents it from connecting immediately. We'll control when it connects from a React component.

## Step 7: Create the SocketConnection component

We created `src/components/SocketConnection.tsx`:

```tsx
"use client";

import { useEffect } from "react";
import { socket } from "@/socket";

export default function SocketConnection() {
  useEffect(() => {
    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  return null;
}
```

**How it works:**

- `"use client"` allows the component to use React hooks in Next.js.
- `useEffect` runs after the component mounts in the browser.
- `socket.connect()` establishes the connection to Express.
- The cleanup function disconnects when the component unmounts.
- `return null` means the component doesn't render any visible HTML.

## Step 8: Mount SocketConnection in the root layout

We placed the component in `src/app/layout.tsx`:

```tsx
import SocketConnection from "@/components/SocketConnection";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SocketConnection />
        {children}
      </body>
    </html>
  );
}
```

**Why the root layout?**

The root layout wraps the pages covered by that layout. Mounting the connection component there lets visitors connect whether they visit the storefront or the admin dashboard.

The connection can remain active as users navigate between pages under the same root layout.

## Step 9: Count connections on the Express server

We added this code in `server.ts`:

```ts
let onlineUsers = 0;

io.on("connection", (socket) => {
  onlineUsers++;

  io.emit("onlineUsers", onlineUsers);

  socket.on("disconnect", () => {
    onlineUsers--;

    io.emit("onlineUsers", onlineUsers);
  });
});
```

**How it works:**

1. A browser connects.
2. `onlineUsers++` increases the count.
3. `io.emit("onlineUsers", onlineUsers)` broadcasts the updated count to every connected client.
4. When a browser disconnects, `onlineUsers--` decreases the count.
5. The updated count is broadcast again.

**Important:** This is an initial connection counter. It counts active Socket.IO connections, not unique authenticated users. Multiple tabs belonging to one person can count separately.

## Step 10: Display the count in Next.js

We created `src/components/OnlineUsers.tsx`:

```tsx
"use client";

import { useEffect, useState } from "react";
import { socket } from "@/socket";

export default function OnlineUsers() {
  const [onlineUsers, setOnlineUsers] = useState(0);

  useEffect(() => {
    const handleOnlineUsers = (count: number) => {
      setOnlineUsers(count);
    };

    socket.on("onlineUsers", handleOnlineUsers);

    return () => {
      socket.off("onlineUsers", handleOnlineUsers);
    };
  }, []);

  return (
    <div className="rounded-lg border p-5">
      <p className="text-sm text-gray-500">Users online</p>
      <p className="text-3xl font-bold">{onlineUsers}</p>
    </div>
  );
}
```

**How it works:**

- `useState(0)` stores the count displayed on the page.
- `socket.on()` listens for the `onlineUsers` event from Express.
- `setOnlineUsers(count)` updates React state whenever a new count arrives.
- `socket.off()` removes this event listener when the component unmounts.

## Step 11: Add the counter to the admin dashboard

Import the component into the admin dashboard page:

```tsx
import OnlineUsers from "@/components/OnlineUsers";

export default function AdminDashboard() {
  return (
    <div>
      <h1>Admin Dashboard</h1>

      <OnlineUsers />

      {/* Keep the rest of your dashboard here */}
    </div>
  );
}
```

The card displays the latest count received from the Express server.

## How the whole system works

1. A visitor opens the website.
2. `SocketConnection` connects the browser to Express.
3. Express detects the connection and updates its counter.
4. Express broadcasts the new count using the `onlineUsers` event.
5. The admin dashboard listens for that event.
6. React updates the displayed number without a page refresh.
7. When a connection closes, Express broadcasts the reduced count.

## Important limitations

- **Connection count vs. unique users:** This version counts browser connections, not unique people.
- **Server restart:** The counter resets when Express restarts because it is stored in memory.
- **Multiple backend instances:** An in-memory counter works for one server process. Multiple instances require shared state, such as Redis, and an appropriate Socket.IO adapter.
- **Authentication:** This version does not yet verify the visitor's identity through your existing authentication system.
- **Initial dashboard value:** The dashboard starts at `0` until it receives a count event. A newly connected admin may need the server to send the current count directly after the listener is ready, or to use a snapshot/request event, to avoid briefly displaying a stale value.

## Possible next improvements

1. Count unique authenticated users instead of connections.
2. Handle multiple browser tabs belonging to the same user.
3. Show online users and their identities to authorized administrators.
4. Add a reconnect-safe initial count so the dashboard gets the latest value immediately.
5. Add Redis if the backend later runs on multiple instances.
