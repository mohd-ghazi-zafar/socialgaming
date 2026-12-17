const {
    getGameSenderIdentity,
    sendGameMessage
} = require("../games/module/chat/gameLIveChatModule");

// Track active sockets inside games: playerKey (player_uid / user_uid) -> socket.id
const activeGameSockets = new Map();

const initGameChatSocket = (io) => {
    io.on("connection", (socket) => {

        // =====================================================
        // 1. JOIN LIVE GAME CHAT (& OPTIONAL AUDIO)
        // =====================================================
        socket.on("join_game_chat", async ({ game_uid, user_id, user_uid, player_uid }, callback) => {
            try {
                if (!game_uid || (!user_id && !user_uid)) {
                    if (callback) callback({ success: false, message: "game_uid and user_id/user_uid required" });
                    return;
                }

                const sender = await getGameSenderIdentity({ user_id, user_uid });
                if (!sender) {
                    if (callback) callback({ success: false, message: "Invalid user" });
                    return;
                }

                const playerKey = player_uid || sender.user_uid || String(sender.user_id);

                socket.gameUid = game_uid;
                socket.gamePlayerKey = playerKey;
                socket.gameUserId = sender.user_id;

                activeGameSockets.set(playerKey, socket.id);

                // Join game broadcast channel & personal channel (for WebRTC peer routing)
                socket.join(`game_${game_uid}`);
                socket.join(`game_player_${playerKey}`);

                socket.to(`game_${game_uid}`).emit("game_player_joined_chat", {
                    game_uid,
                    player_uid: playerKey,
                    user_id: sender.user_id,
                    sender_name: sender.sender_name,
                    sender_image: sender.sender_image
                });

                if (callback) {
                    callback({
                        success: true,
                        my_player: {
                            player_uid: playerKey,
                            ...sender
                        }
                    });
                }
            } catch (err) {
                console.error("Socket join_game_chat error:", err.message);
                if (callback) callback({ success: false, message: err.message });
            }
        });

        // =====================================================
        // 2. LEAVE LIVE GAME CHAT
        // =====================================================
        socket.on("leave_game_chat", ({ game_uid, player_uid }) => {
            const gUid = game_uid || socket.gameUid;
            const pKey = player_uid || socket.gamePlayerKey;

            if (gUid) socket.leave(`game_${gUid}`);
            if (pKey) {
                socket.leave(`game_player_${pKey}`);
                activeGameSockets.delete(pKey);
            }

            if (gUid && pKey) {
                io.to(`game_${gUid}`).emit("game_player_left_chat", {
                    game_uid: gUid,
                    player_uid: pKey
                });
            }
        });

        // =====================================================
        // 3. SEND LIVE GAME CHAT MESSAGE (NO IMAGE SUPPORT)
        // =====================================================
        socket.on("send_game_message", async (payload, callback) => {
            try {
                const {
                    game_uid,
                    player_uid = null,
                    user_id = null,
                    user_uid = null,
                    message_type = "text",
                    content = null,
                    media_url = null,
                    media_duration = null,
                    waveform = [],
                    reply_to_message_id = null,
                    mentions = []
                } = payload;

                const allowedTypes = ["text", "voice", "sticker", "quick_chat", "gift", "system"];
                if (!allowedTypes.includes(message_type)) {
                    if (callback) callback({ success: false, message: "Message type not allowed in game chat" });
                    return;
                }

                const sender = await getGameSenderIdentity({ user_id, user_uid });
                if (!sender) {
                    if (callback) callback({ success: false, message: "Invalid user" });
                    return;
                }

                const savedMessage = await sendGameMessage({
                    game_uid,
                    player_uid: player_uid || sender.user_uid,
                    sender_user_id: sender.user_id,
                    message_type,
                    content: content ? content.trim() : null,
                    media_url,
                    media_duration,
                    waveform,
                    reply_to_message_id,
                    mentions
                });

                io.to(`game_${game_uid}`).emit("new_game_message", savedMessage);

                if (callback) callback({ success: true, data: savedMessage });
            } catch (err) {
                console.error("Socket send_game_message error:", err.message);
                if (callback) callback({ success: false, message: err.message });
            }
        });

        // =====================================================
        // 4. LIVE TYPING INDICATOR
        // =====================================================
        socket.on("game_typing", ({ game_uid, player_uid, sender_name }) => {
            if (game_uid) {
                socket.to(`game_${game_uid}`).emit("game_player_typing", {
                    game_uid,
                    player_uid,
                    sender_name
                });
            }
        });

        socket.on("game_stop_typing", ({ game_uid, player_uid }) => {
            if (game_uid) {
                socket.to(`game_${game_uid}`).emit("game_player_stop_typing", {
                    game_uid,
                    player_uid
                });
            }
        });

        // =====================================================
        // 5. LIVE GAME AUDIO: MIC TOGGLE & SPEAKING INDICATOR
        // =====================================================
        socket.on("game_toggle_mic", ({ game_uid, player_uid, is_mic_on }, callback) => {
            if (!game_uid || !player_uid) {
                if (callback) callback({ success: false, message: "game_uid and player_uid required" });
                return;
            }

            io.to(`game_${game_uid}`).emit("game_player_mic_changed", {
                game_uid,
                player_uid,
                is_mic_on: Boolean(is_mic_on)
            });

            if (callback) callback({ success: true, is_mic_on: Boolean(is_mic_on) });
        });

        socket.on("game_speaking", ({ game_uid, player_uid, is_speaking }) => {
            if (game_uid && player_uid) {
                socket.to(`game_${game_uid}`).emit("game_player_speaking", {
                    game_uid,
                    player_uid,
                    is_speaking: Boolean(is_speaking)
                });
            }
        });

        // =====================================================
        // 6. LIVE GAME AUDIO: WEBRTC SIGNALING
        // =====================================================
        socket.on("game_audio_offer", ({ game_uid, from_player_uid, to_player_uid, offer }) => {
            if (!to_player_uid || !offer) return;
            io.to(`game_player_${to_player_uid}`).emit("game_audio_offer", {
                game_uid,
                from_player_uid,
                offer
            });
        });

        socket.on("game_audio_answer", ({ game_uid, from_player_uid, to_player_uid, answer }) => {
            if (!to_player_uid || !answer) return;
            io.to(`game_player_${to_player_uid}`).emit("game_audio_answer", {
                game_uid,
                from_player_uid,
                answer
            });
        });

        socket.on("game_ice_candidate", ({ game_uid, from_player_uid, to_player_uid, candidate }) => {
            if (!to_player_uid || !candidate) return;
            io.to(`game_player_${to_player_uid}`).emit("game_ice_candidate", {
                game_uid,
                from_player_uid,
                candidate
            });
        });

        // =====================================================
        // 7. DISCONNECT CLEANUP
        // =====================================================
        socket.on("disconnect", () => {
            if (socket.gamePlayerKey) {
                activeGameSockets.delete(socket.gamePlayerKey);
            }
            if (socket.gameUid && socket.gamePlayerKey) {
                io.to(`game_${socket.gameUid}`).emit("game_player_left_chat", {
                    game_uid: socket.gameUid,
                    player_uid: socket.gamePlayerKey
                });
            }
        });
    });
};

module.exports = initGameChatSocket;