// server.ts
import { Server, Socket } from 'socket.io';
import config from './config/config';
import { connectDB } from '../db';
import app from './app';




//Starts the server (app.listen(...)) — entry point of your app.



console.log("Connecting to:", process.env.MONGO_URI)
connectDB();

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});


const io = new Server(3003, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
})





export  function broadcastToGuestbookRoom(
  room: string,
  eventName: string,
  payload: any,
  broadcasterSocketId: string
) {
  console.log(
    `📢 Broadcasting '${eventName}' to room '${room}' (excluding ${broadcasterSocketId})`
  );

  io.to(room)
    .except(broadcasterSocketId)
    .emit(eventName, payload);
}

// ---------------------------------------------
// Default Namespace Connection
// ---------------------------------------------
io.on('connection', (socket: Socket) => {
  console.log(`✅ New client connected: ${socket.id}`);

  // Client joins a specific guestbook (by publicID)
  socket.on('joinGuestbook', (guestbookId: string[] | string) => {
    socket.join(guestbookId)
    console.log(`➡️ Client ${socket.id} joined guestbook room: ${guestbookId}`);
  });

  socket.on('leaveGuestbook', (guestbookId: string[]) => {
    guestbookId.forEach(e => socket.leave(e))
    console.log(`➡️ Client ${socket.id} no longer listens to guestbook room(s): ${guestbookId}`);
  });




  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// ---------------------------------------------
// Start the Server
// ---------------------------------------------