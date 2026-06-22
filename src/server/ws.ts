import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { verifyToken } from "./auth";

export function setupSocketIO(httpServer: HttpServer): Server {
  const io = new Server(httpServer, { cors: { origin: "*" } });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) { next(new Error("Authentication required")); return; }
    const result = verifyToken(token);
    if (!result.valid) { next(new Error("Invalid token")); return; }
    (socket as any).userId = result.payload.userId;
    (socket as any).userName = result.payload.email;
    next();
  });

  io.on("connection", (socket) => {
    const userId = (socket as any).userId;
    console.log(`User ${userId} connected`);

    socket.on("join_channel", (channelId: string) => {
      socket.join(`channel:${channelId}`);
      io.to(`channel:${channelId}`).emit("user_joined", { userId, channelId });
    });

    socket.on("leave_channel", (channelId: string) => {
      socket.leave(`channel:${channelId}`);
      io.to(`channel:${channelId}`).emit("user_left", { userId, channelId });
    });

    socket.on("send_message", (data: { channelId: string; content: string }) => {
      io.to(`channel:${data.channelId}`).emit("new_message", {
        channelId: data.channelId,
        authorId: userId,
        content: data.content,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on("typing", (data: { channelId: string }) => {
      socket.to(`channel:${data.channelId}`).emit("user_typing", { userId, channelId: data.channelId });
    });

    socket.on("disconnect", () => {
      console.log(`User ${userId} disconnected`);
    });
  });

  return io;
}