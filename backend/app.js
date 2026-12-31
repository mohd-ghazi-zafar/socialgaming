// // const express = require("express");
// // const cors = require("cors");
// // const helmet = require("helmet");
// // const morgan = require("morgan");
// // const cookieParser = require("cookie-parser");

// // /* ================= ROUTES IMPORTS ================= */




// // const app = express();

// // /* ================= MIDDLEWARE ================= */

// // app.use(cors({
// //   "origin": "*",
// //   "methods": "GET,POST,PUT,DELETE,PATCH,OPTIONS",
// //   "allowedHeaders": "Content-Type,Authorization",
// //   "credentials": true
// // }
// // ));

// // app.use(helmet());

// // app.use(morgan("dev"));

// // app.use(express.json());

// // app.use(express.urlencoded({ extended: true }));

// // app.use(cookieParser());

// // /* ================= ROUTES ================= */


// // /* ================= DEFAULT ROUTE ================= */

// // app.get("/", (req, res) => {

// //   return res.status(200).json({
// //     success: true,
// //     message: "GAME Backend API Running Successfully"
// //   });

// // });

// // module.exports = app;

// // // // server.js
// // // const express = require("express");
// // // const http = require("http");
// // // const path = require("path");
// // // const { Server } = require("socket.io");
// // // const authRoutes = require("./routes/AuthRoutes");

// // // const app = express();
// // // const server = http.createServer(app);
// // // const io = new Server(server, {
// // //     cors: { origin: "*" }
// // // });

// // // app.set("io", io);
// // // app.use(express.json());
// // // app.use(express.urlencoded({ extended: true }));

// // // // Serve Multer profile uploads via base URL
// // // app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// // // // Mount Auth routes
// // // app.use("/api", authRoutes);

// // // io.on("connection", (socket) => {
// // //     console.log("Client connected:", socket.id);
// // // });

// // // const PORT = process.env.PORT || 5000;
// // // server.listen(PORT, () => {
// // //     console.log(`Server running on port ${PORT}`);
// // // });

// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const cookieParser = require("cookie-parser");
// const path = require("path");

// /* ================= ROUTES IMPORTS ================= */
// const authRoutes = require("./route/signupRoutes");
// const followRoutes = require("./route/followers_followingRoutes");
// const blockRoute = require("./route/blockRoutes")
// const reportRoutes = require("./route/ReportRoutes");
// const bannerRoutes = require("./route/bannerRoutes");
// const adminRoutes = require("./route/adminRoutes");
// const chatRoutes = require("./route/chat/privateChat");
// const momentRoutes = require("./route/momentRoutes")

// const app = express();

// /* ================= MIDDLEWARE ================= */

// app.use(cors({
//   origin: "*",
//   methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
//   allowedHeaders: "Content-Type,Authorization",
//   credentials: true
// }));

// // app.use(
// //   helmet({
// //     crossOriginResourcePolicy: { policy: "cross-origin" } // Allows frontend/mobile apps to load uploaded profile images
// //   })
// // );

// // app.use(morgan("dev"));

// app.use(express.json());

// app.use(express.urlencoded({ extended: true }));

// app.use(cookieParser());

// /* ================= STATIC UPLOADS (MULTER PROFILES) ================= */

// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// /* ================= ROUTES ================= */

// app.use("/api/signuproute", authRoutes);
// app.use("/api/follow", followRoutes);
// app.use("/api/blockroute",blockRoute)
// app.use("/api/report", reportRoutes);
// app.use("/api/banner", bannerRoutes);
// app.use("/api/admin", adminRoutes);
// app.use("/api/chatroute", chatRoutes);
// app.use("/api/momentroute", momentRoutes);
// /* ================= DEFAULT ROUTE ================= */

// app.get("/", (req, res) => {
//   return res.status(200).json({
//     success: true,
//     message: "GAME Backend API Running Successfully"
//   });
// });

// module.exports = app;





// const express = require("express");
// const cors = require("cors");
// const cookieParser = require("cookie-parser");
// const path = require("path");

// /* ================= ROUTES IMPORTS ================= */
// const authRoutes = require("./route/signupRoutes");
// const followRoutes = require("./route/followers_followingRoutes");
// const blockRoute = require("./route/blockRoutes");
// const reportRoutes = require("./route/ReportRoutes");
// const bannerRoutes = require("./route/bannerRoutes");
// const adminRoutes = require("./route/adminRoutes");
// const chatRoutes = require("./route/chat/privateChat");
// const momentRoutes = require("./route/momentRoutes");

// const app = express();

// /* ================= MIDDLEWARE ================= */
// app.use(cors({
//     origin: "*",
//     methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
//     allowedHeaders: "Content-Type,Authorization",
//     credentials: true
// }));

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// /* ================= STATIC UPLOADS ================= */
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// /* ================= ROUTES ================= */
// app.use("/api/signuproute", authRoutes);
// app.use("/api/follow", followRoutes);
// app.use("/api/blockroute", blockRoute);
// app.use("/api/report", reportRoutes);
// app.use("/api/banner", bannerRoutes);
// app.use("/api/admin", adminRoutes);
// app.use("/api/chatroute", chatRoutes);
// app.use("/api/momentroute", momentRoutes);

// /* ================= DEFAULT ROUTE ================= */
// app.get("/", (req, res) => {
//     return res.status(200).json({
//         success: true,
//         message: "GAME Backend API Running Successfully"
//     });
// });

// module.exports = app;

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

/* ================= ROUTES IMPORTS ================= */
const authRoutes = require("./route/signupRoutes");
const followRoutes = require("./route/followers_followingRoutes");
const blockRoute = require("./route/blockRoutes");
const reportRoutes = require("./route/ReportRoutes");
const bannerRoutes = require("./route/bannerRoutes");
const adminRoutes = require("./route/adminRoutes");
const chatRoutes = require("./route/chat/privateChat");
const momentRoutes = require("./route/momentRoutes");
const groupChatRoutes = require("./route/chat/groupChat");
const roomRoutes = require("./route/Room/roomRoutes");
const roomLiveChatRoutes = require("./route/Room/roomLiveChatRoutes");
const roomExtrasRoutes = require("./route/Room/roomExtrasRoutes"); //ghazi added
const gameChatRoutes = require("./games/routes/chat/gameLiveChatRoutes");
const productRoutes = require("./e-commerce/routes/productRoutes");
const userProfileRoutes = require("./route/userprofileRoutes");
const cartDirectRoutes = require("./e-commerce/routes/cart_directRoutes");
const videoResolverRoutes = require("./utils/room/videoResolver"); // ghazi edited
const adminTeamRoutes = require("./route/signupAdminTeamRoutes");
const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors({
    origin: "*",
    methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
    allowedHeaders: "Content-Type,Authorization",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ================= STATIC UPLOADS ================= */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ================= ROUTES ================= */
app.use("/api/signuproute", authRoutes);
app.use("/api/follow", followRoutes);
app.use("/api/blockroute", blockRoute);
app.use("/api/report", reportRoutes);
app.use("/api/banner", bannerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chatroute", chatRoutes);
app.use("/api/momentroute", momentRoutes);
app.use("/api/groupchat", groupChatRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/roomlive", roomLiveChatRoutes);
app.use("/api/roomextras", roomExtrasRoutes); //ghazi added
app.use("/api/gamelive", gameChatRoutes);
app.use("/api/products", productRoutes);
app.use("/api/userprofile", userProfileRoutes);
app.use("/api/cart", cartDirectRoutes);
app.use("/api/video", videoResolverRoutes); // ghazi edited
app.use("/api/adminteam", adminTeamRoutes);
/* ================= DEFAULT ROUTE ================= */
app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "GAME Backend API Running Successfully"
    });
});

module.exports = app;