const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        allowedHeaders: "*",
        methods: ["GET", "POST"],
        allowedHeaders: "*",
        credentials: true
    }
});
const rooms = new Set(["general", "random"]);

// server static files
app.use(express.static(path.join(__dirname, "public")));

// simple route
app.use("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// socket.io
io.on("connection", (socket) => {
  console.log("User connected");

  socket.username = "GOOGLE";

  // handle new message
  socket.on("chat message", (msg) => {
    // handle brodcasting
    io.emit("chat message", {
      username: socket.username,
      message: msg,
      timestamp: new Date().toISOString(),
    });
  });

  // handle username change
  socket.on("set username", (username) => {
    let oldUsername = socket.username;

    socket.username = username || "GOOGLE";
    io.emit("user joined", {
      oldUsername: oldUsername,
      newUsername: socket.username,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
    io.emit("user left", { username: socket.username });
  });
});

server.listen(3000, () => {
  console.log(`server is running on port 3000`);
});
