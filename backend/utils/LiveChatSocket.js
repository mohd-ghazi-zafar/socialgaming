const {
    getRoomMemberIdentity,
    sendRoomMessage,
    getRoomAudioStageState
} = require("../module/Room/roomLiveChatModule");

// Track active sockets inside rooms: room_member_uid -> socket.id
const activeRoomSockets = new Map();
// Track active floating PiP video per room: room_uid -> { url, started_by, updated_at } // ghazi edited
const activeRoomPipVideos = new Map(); // ghazi edited

// Validate video URLs from all social platforms and uploaded gallery files // ghazi edited
const isValidPipVideoUrl = (raw) => { // ghazi edited
    if (typeof raw !== "string") return false; // ghazi edited
    const trimmed = raw.trim(); // ghazi edited
    if (!trimmed) return false; // ghazi edited
    // Allow relative uploaded gallery/server paths like /uploads/room/... or /uploads/moments/... // ghazi edited
    if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) return true; // ghazi edited
    // Allow direct http/https links from social platforms (YouTube, Vimeo, TikTok, Instagram, Facebook, X/Twitter, Twitch, Dailymotion, etc.) or direct video files // ghazi edited
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`; // ghazi edited
    try { // ghazi edited
        const parsed = new URL(withProto); // ghazi edited
        return ["http:", "https:"].includes(parsed.protocol) && Boolean(parsed.hostname); // ghazi edited
    } catch { // ghazi edited
        return false; // ghazi edited
    } // ghazi edited
}; // ghazi edited

const initRoomSocket = (io) => {
    io.on("connection", (socket) => {

        // =====================================================
        // 1. JOIN LIVE ROOM (CHAT + AUDIO STAGE)
        // =====================================================
        socket.on("join_live_room", async ({ room_uid, user_id, room_member_uid }, callback) => {
            try {
                if (!room_uid || (!user_id && !room_member_uid)) {
                    if (callback) callback({ success: false, message: "room_uid and user_id/room_member_uid required" });
                    return;
                }

                const member = await getRoomMemberIdentity(room_uid, { user_id, room_member_uid });
                if (!member) {
                    if (callback) callback({ success: false, message: "You are not a member of this room" });
                    return;
                }

                if (!member.room_is_active) {
                    if (callback) callback({ success: false, message: "This room is no longer active" });
                    return;
                }

                socket.roomUid = room_uid;
                socket.roomMemberUid = member.room_member_uid;

                activeRoomSockets.set(member.room_member_uid, socket.id);

                // Join both the room broadcast channel and personal room_member_uid channel (for WebRTC peer routing)
                socket.join(`room_${room_uid}`);
                socket.join(`room_member_${member.room_member_uid}`);

                const stageState = await getRoomAudioStageState(room_uid);

                // Notify other room members that this member joined the live stage
                socket.to(`room_${room_uid}`).emit("room_member_joined_live", {
                    room_uid,
                    room_member_uid: member.room_member_uid,
                    member_name: member.member_name,
                    member_image: member.member_image,
                    seat_no: member.seat_no,
                    mic_allowed: member.mic_allowed,
                    group_role: member.group_role
                });

                const currentPip = activeRoomPipVideos.get(room_uid) || null; // ghazi edited
                if (currentPip) { // ghazi edited
                    socket.emit("room_pip_video_updated", { // ghazi edited
                        room_uid, // ghazi edited
                        ...currentPip // ghazi edited
                    }); // ghazi edited
                } // ghazi edited

                if (callback) {
                    callback({
                        success: true,
                        my_member: member,
                        stage: stageState,
                        pip_video: currentPip // ghazi edited
                    });
                }
            } catch (err) {
                console.error("Socket join_live_room error:", err.message);
                if (callback) callback({ success: false, message: err.message });
            }
        });

        // =====================================================
        // 2. LEAVE LIVE ROOM
        // =====================================================
        socket.on("leave_live_room", ({ room_uid, room_member_uid }) => {
            const rUid = room_uid || socket.roomUid;
            const mUid = room_member_uid || socket.roomMemberUid;

            if (rUid) socket.leave(`room_${rUid}`);
            if (mUid) {
                socket.leave(`room_member_${mUid}`);
                activeRoomSockets.delete(mUid);
            }

            if (rUid && mUid) {
                io.to(`room_${rUid}`).emit("room_member_left_live", {
                    room_uid: rUid,
                    room_member_uid: mUid
                });
            }
        });

        // =====================================================
        // 3. SEND LIVE ROOM CHAT MESSAGE (VIA SOCKET)
        // =====================================================
        socket.on("send_room_message", async (payload, callback) => {
            try {
                const {
                    room_uid,
                    room_member_uid,
                    user_id,
                    message_type = "text",
                    content = null,
                    media_url = null,
                    media_duration = null,
                    waveform = [],
                    reply_to_message_id = null,
                    mentions = []
                } = payload;

                const member = await getRoomMemberIdentity(room_uid, { user_id, room_member_uid });
                if (!member) {
                    if (callback) callback({ success: false, message: "Not a valid room member" });
                    return;
                }

                const savedMessage = await sendRoomMessage({
                    room_uid,
                    room_member_uid: member.room_member_uid,
                    sender_user_id: member.user_id,
                    message_type,
                    content: content ? content.trim() : null,
                    media_url,
                    media_duration,
                    waveform,
                    reply_to_message_id,
                    mentions
                });

                io.to(`room_${room_uid}`).emit("new_room_message", savedMessage);

                if (callback) callback({ success: true, data: savedMessage });
            } catch (err) {
                console.error("Socket send_room_message error:", err.message);
                if (callback) callback({ success: false, message: err.message });
            }
        });

        // =====================================================
        // 4. LIVE TYPING INDICATOR (IDENTIFIED BY room_member_uid)
        // =====================================================
        socket.on("room_typing", ({ room_uid, room_member_uid, member_name }) => {
            if (room_uid) {
                socket.to(`room_${room_uid}`).emit("room_member_typing", {
                    room_uid,
                    room_member_uid,
                    member_name
                });
            }
        });

        socket.on("room_stop_typing", ({ room_uid, room_member_uid }) => {
            if (room_uid) {
                socket.to(`room_${room_uid}`).emit("room_member_stop_typing", {
                    room_uid,
                    room_member_uid
                });
            }
        });

        // =====================================================
        // 5. LIVE AUDIO: TOGGLE MIC & SPEAKING WAVE INDICATOR
        // =====================================================
        socket.on("room_toggle_mic", async ({ room_uid, room_member_uid, is_mic_on }, callback) => {
            try {
                const member = await getRoomMemberIdentity(room_uid, { room_member_uid });
                if (!member) {
                    if (callback) callback({ success: false, message: "Member not found" });
                    return;
                }

                // Enforce your room's seat & mute rules before allowing mic unmute
                const isMemberMuted = (member.muted_members || []).includes(String(member.user_id));
                const isSeatMuted = member.seat_no !== null && (member.muted_seats || []).includes(member.seat_no);

                if (is_mic_on && (!member.mic_allowed || isMemberMuted || isSeatMuted)) {
                    if (callback) {
                        callback({
                            success: false,
                            message: "Your mic is muted by the host or you need to take an unmuted seat first"
                        });
                    }
                    return;
                }

                io.to(`room_${room_uid}`).emit("room_member_mic_changed", {
                    room_uid,
                    room_member_uid: member.room_member_uid,
                    seat_no: member.seat_no,
                    is_mic_on: Boolean(is_mic_on)
                });

                if (callback) callback({ success: true, is_mic_on: Boolean(is_mic_on) });
            } catch (err) {
                console.error("Socket room_toggle_mic error:", err.message);
                if (callback) callback({ success: false, message: err.message });
            }
        });

        // Voice activity detection (for glowing avatar ring while talking)
        socket.on("room_speaking", ({ room_uid, room_member_uid, is_speaking }) => {
            if (room_uid && room_member_uid) {
                socket.to(`room_${room_uid}`).emit("room_member_speaking", {
                    room_uid,
                    room_member_uid,
                    is_speaking: Boolean(is_speaking)
                });
            }
        });

        // =====================================================
        // 6. LIVE AUDIO: WEBRTC PEER-TO-PEER SIGNALING BY room_member_uid
        // =====================================================
        socket.on("room_audio_offer", ({ room_uid, from_member_uid, to_member_uid, offer }) => {
            if (!to_member_uid || !offer) return;
            io.to(`room_member_${to_member_uid}`).emit("room_audio_offer", {
                room_uid,
                from_member_uid,
                offer
            });
        });

        socket.on("room_audio_answer", ({ room_uid, from_member_uid, to_member_uid, answer }) => {
            if (!to_member_uid || !answer) return;
            io.to(`room_member_${to_member_uid}`).emit("room_audio_answer", {
                room_uid,
                from_member_uid,
                answer
            });
        });

        socket.on("room_ice_candidate", ({ room_uid, from_member_uid, to_member_uid, candidate }) => {
            if (!to_member_uid || !candidate) return;
            io.to(`room_member_${to_member_uid}`).emit("room_ice_candidate", {
                room_uid,
                from_member_uid,
                candidate
            });
        });

        // ===================================================== // ghazi edited
        // 6b. ROOM-WIDE FLOATING PIP VIDEO SYNC // ghazi edited
        // ===================================================== // ghazi edited
        socket.on("get_room_pip_video", ({ room_uid }, callback) => { // ghazi edited
            const rUid = room_uid || socket.roomUid; // ghazi edited
            if (!rUid) { // ghazi edited
                if (callback) callback({ success: false, pip_video: null }); // ghazi edited
                return; // ghazi edited
            } // ghazi edited
            socket.join(`room_${rUid}`); // ghazi edited
            const currentPip = activeRoomPipVideos.get(rUid) || null; // ghazi edited
            if (callback) callback({ success: true, pip_video: currentPip }); // ghazi edited
        }); // ghazi edited

        socket.on("set_room_pip_video", ({ room_uid, url, started_by }, callback) => { // ghazi edited
            const rUid = room_uid || socket.roomUid; // ghazi edited
            if (!rUid) { // ghazi edited
                if (callback) callback({ success: false, message: "room_uid is required" }); // ghazi edited
                return; // ghazi edited
            } // ghazi edited
            socket.join(`room_${rUid}`); // ghazi edited
            const cleanUrl = typeof url === "string" ? url.trim() : ""; // ghazi edited
            if (cleanUrl) { // ghazi edited
                if (!isValidPipVideoUrl(cleanUrl)) { // ghazi edited
                    if (callback) callback({ success: false, message: "Invalid video URL or uploaded file path" }); // ghazi edited
                    return; // ghazi edited
                } // ghazi edited
                const normalizedUrl = cleanUrl.startsWith("uploads/") ? `/${cleanUrl}` : cleanUrl; // ghazi edited
                const entry = { // ghazi edited
                    url: normalizedUrl, // ghazi edited
                    started_by: started_by || null, // ghazi edited
                    updated_at: Date.now() // ghazi edited
                }; // ghazi edited
                activeRoomPipVideos.set(rUid, entry); // ghazi edited
                io.to(`room_${rUid}`).emit("room_pip_video_updated", { // ghazi edited
                    room_uid: rUid, // ghazi edited
                    ...entry // ghazi edited
                }); // ghazi edited
            } else { // ghazi edited
                activeRoomPipVideos.delete(rUid); // ghazi edited
                io.to(`room_${rUid}`).emit("room_pip_video_updated", { // ghazi edited
                    room_uid: rUid, // ghazi edited
                    url: null, // ghazi edited
                    started_by: null, // ghazi edited
                    updated_at: Date.now() // ghazi edited
                }); // ghazi edited
            } // ghazi edited
            if (callback) callback({ success: true }); // ghazi edited
        }); // ghazi edited

        // ===================================================== //ghazi added
        // 6c. GIFTS, SETTINGS, STAGE MODES, LINK & KICKOUT SYNC //ghazi added
        // ===================================================== //ghazi added
        socket.on("room_stage_mode_changed", ({ room_uid, mode }) => { //ghazi added
            const rUid = room_uid || socket.roomUid; //ghazi added
            if (!rUid) return; //ghazi added
            io.to(`room_${rUid}`).emit("room_stage_mode_changed", { room_uid: rUid, mode }); //ghazi added
        }); //ghazi added

        socket.on("room_auction_bid", ({ room_uid, bidder, amount }) => { //ghazi added
            const rUid = room_uid || socket.roomUid; //ghazi added
            if (!rUid) return; //ghazi added
            io.to(`room_${rUid}`).emit("room_auction_bid", { room_uid: rUid, bidder, amount, ts: Date.now() }); //ghazi added
        }); //ghazi added

        socket.on("room_link_invite", ({ room_uid, target_room, duration_mins, sender_name }) => { //ghazi added
            const rUid = room_uid || socket.roomUid; //ghazi added
            if (!rUid) return; //ghazi added
            io.to(`room_${rUid}`).emit("room_link_invite", { room_uid: rUid, target_room, duration_mins, sender_name, ts: Date.now() }); //ghazi added
        }); //ghazi added

        socket.on("room_member_kicked", ({ room_uid, target_name, seat_number }) => { //ghazi added
            const rUid = room_uid || socket.roomUid; //ghazi added
            if (!rUid) return; //ghazi added
            io.to(`room_${rUid}`).emit("room_member_kicked", { room_uid: rUid, target_name, seat_number, ts: Date.now() }); //ghazi added
        }); //ghazi added

        // =====================================================
        // 7. DISCONNECT CLEANUP
        // =====================================================
        socket.on("disconnect", () => {
            if (socket.roomMemberUid) {
                activeRoomSockets.delete(socket.roomMemberUid);
            }
            if (socket.roomUid && socket.roomMemberUid) {
                const roomSet = io.sockets.adapter.rooms.get(`room_${socket.roomUid}`); //ghazi added
                const viewersCount = roomSet ? roomSet.size : 0; //ghazi added
                io.to(`room_${socket.roomUid}`).emit("room_member_left_live", {
                    room_uid: socket.roomUid,
                    room_member_uid: socket.roomMemberUid,
                    viewers_count: viewersCount //ghazi added
                });
            }
        });
    });
};

module.exports = initRoomSocket;