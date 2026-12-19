// // // require("dotenv").config();

// // // const app = require("./app");

// // // const PORT = process.env.PORT || 7011;

// // // app.listen(PORT, () => {

// // //   console.log(`🚀 Server Running On Port ${PORT}`);

// // // });

// // require("dotenv").config();
// // const http = require("http");
// // const { Server } = require("socket.io");
// // const app = require("./app");

// // const server = http.createServer(app);

// // const io = new Server(server, {
// //   cors: {
// //     origin: "*",
// //     methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
// //   }
// // });

// // // Make io accessible inside controllers via req.app.get("io")
// // app.set("io", io);

// // io.on("connection", (socket) => {
// //   console.log("Client connected:", socket.id);

// //   socket.on("disconnect", () => {
// //     console.log("Client disconnected:", socket.id);
// //   });
// // });

// // const PORT = process.env.PORT || 9700;

// // server.listen(PORT, () => {
// //   console.log(`GAME Backend Server running on port ${PORT}`);
// // });


// require("dotenv").config();
// const http = require("http");
// const { Server } = require("socket.io");
// const app = require("./app");
// const initChatSocket = require("./utils/ChatSocket");

// const server = http.createServer(app);

// const io = new Server(server, {
//     cors: {
//         origin: "*",
//         methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
//     }
// });

// // Make io accessible inside controllers via req.app.get("io")
// app.set("io", io);

// // Initialize real-time chat socket listeners
// initChatSocket(io);

// const PORT = process.env.PORT || 9700;

// server.listen(PORT, () => {
//     console.log(`GAME Backend Server running on port ${PORT}`);
// });

require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const initChatSocket = require("./utils/ChatSocket");
const initRoomSocket = require("./utils/LiveChatSocket");
const initGameSocket = require("./games/GameSocket");
const initGameChatSocket = require("./utils/LiveGameChatSocket");

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
    }
});

// Make io accessible inside controllers via req.app.get("io")
app.set("io", io);

// Initialize real-time chat, voice recording indicators & online status
initChatSocket(io);
initRoomSocket(io);
// Real-time multiplayer games: Ludo, Chess, Domino, Jakaro
initGameSocket(io);
initGameChatSocket(io);
const PORT = process.env.PORT || 9700;

server.listen(PORT, () => {
    console.log(`GAME Backend Server running on port ${PORT}`);
});