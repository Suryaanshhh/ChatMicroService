const express = require("express");
const http = require("http");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const websockets = require("ws");
// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(
  process.env.MONGODB_URI ,
  {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }
);

const webSocketServer = new websockets.Server({ port: 4000 });
let users = new Map();
webSocketServer.on("connection", (ws) => {
  console.log("new user joined");

  ws.on("message", (message) => {
    const buffer = Buffer.from(message);
    const sJSON = buffer.toString("utf-8");
    const data = JSON.parse(sJSON);
    console.log(data);

    if (data.type === "register") {
      const { roomInfo } = data;
      users.set(roomInfo, ws);
      console.log("user joined the chat");
    }
    if ((data.type == "Dm")) {
      const { to, message } = data;
      const targetedWs = users.get(to);
      if (targetedWs) {
        targetedWs.send(JSON.stringify(message));
      }
    }
    if ((data.type == "Dm" && data.message=='best offer sent')) {
        const { to, message } = data;
        const targetedWs = users.get(to);
        if (targetedWs) {
          targetedWs.send(JSON.stringify(message));
        }
      }

  });

  ws.on("close", () => {
    // Remove user from the map when they disconnect
    users.forEach((socket, roomInfo) => {
      if (socket === ws) {
        users.delete(roomInfo); // Remove the user from the `Map`
        console.log(`${roomInfo} disconnected`);
      }
    });
  });
});

// Routes
const chatRoutes = require("./routes/chat");
app.use("/api/chat", chatRoutes);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = { app };
