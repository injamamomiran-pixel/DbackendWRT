const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const { connectDB } = require("./utils/db");
const socketHandler = require("./socket");

const PORT = process.env.PORT || 8000;
const server = http.createServer(app);

// Socket.IO Server
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});


// Database Connection
connectDB();

// Socket Events
socketHandler(io);

server.listen(PORT,"0.0.0.0",  () => {
    console.log(`🚀 Server Running : http://localhost:${PORT}`);
});