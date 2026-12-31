const pool = require("../../config/connection"); //ghazi added
const { //ghazi added
    getGiftCatalog, //ghazi added
    getGiftById, //ghazi added
    recordGiftTransaction, //ghazi added
    getRoomSponsors, //ghazi added
    grabLuckyBag, //ghazi added
    getUserBackpack //ghazi added
} = require("../../module/Room/roomGiftModule"); //ghazi added
const { //ghazi added
    getRoomSettings, //ghazi added
    updateRoomSettings, //ghazi added
    addRoomXp, //ghazi added
    addAdminRecord, //ghazi added
    getAdminRecords, //ghazi added
    getAdminPermissions, //ghazi added
    upsertAdminPermission, //ghazi added
    getRoomActivities, //ghazi added
    toggleActivitySubscribe //ghazi added
} = require("../../module/Room/roomExtrasModule"); //ghazi added

// GET /api/gifts or /api/roomextras/gifts //ghazi added
const listGifts = async (req, res) => { //ghazi added
    try { //ghazi added
        const gifts = await getGiftCatalog(); //ghazi added
        return res.status(200).json({ success: true, data: gifts }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load gifts", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// POST /api/roomextras/:roomUid/gifts/send //ghazi added
const sendRoomGift = async (req, res) => { //ghazi added
    try { //ghazi added
        const { roomUid } = req.params; //ghazi added
        const { gift_id, qty = 1, recipient_label = "Host" } = req.body; //ghazi added
        const senderId = req.user?.id || req.body?.sender_id || 0; //ghazi added
        const senderName = req.user?.name || req.body?.sender_name || "Player"; //ghazi added
        const safeQty = Math.max(1, Math.min(999, Number(qty) || 1)); //ghazi added

        const gift = await getGiftById(gift_id); //ghazi added
        if (!gift) { //ghazi added
            return res.status(404).json({ success: false, message: "Gift not found" }); //ghazi added
        } //ghazi added

        const totalCoins = gift.coins * safeQty; //ghazi added
        const tx = await recordGiftTransaction({ //ghazi added
            room_uid: roomUid, //ghazi added
            sender_id: senderId, //ghazi added
            sender_name: senderName, //ghazi added
            recipient_label, //ghazi added
            gift_id: gift.id, //ghazi added
            gift_name: gift.name, //ghazi added
            qty: safeQty, //ghazi added
            total_coins: totalCoins //ghazi added
        }); //ghazi added

        const progress = await addRoomXp(roomUid, totalCoins); //ghazi added
        const sponsors = await getRoomSponsors(roomUid); //ghazi added

        const io = req.app.get("io"); //ghazi added
        if (io) { //ghazi added
            io.to(`room_${roomUid}`).emit("room_gift_sent", { //ghazi added
                room_uid: roomUid, //ghazi added
                gift, //ghazi added
                qty: safeQty, //ghazi added
                total_coins: totalCoins, //ghazi added
                sender_id: senderId, //ghazi added
                sender_name: senderName, //ghazi added
                recipient_label, //ghazi added
                room_xp: progress?.room_xp || 0, //ghazi added
                room_level: progress?.room_level || 1, //ghazi added
                sponsors //ghazi added
            }); //ghazi added
        } //ghazi added

        return res.status(201).json({ success: true, data: { transaction: tx, sponsors, ...progress } }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to send gift", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/:roomUid/sponsors //ghazi added
const listRoomSponsors = async (req, res) => { //ghazi added
    try { //ghazi added
        const sponsors = await getRoomSponsors(req.params.roomUid); //ghazi added
        return res.status(200).json({ success: true, data: sponsors }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load sponsors", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// POST /api/roomextras/:roomUid/lucky-bag/grab //ghazi added
const grabRoomLuckyBag = async (req, res) => { //ghazi added
    try { //ghazi added
        const result = await grabLuckyBag(req.params.roomUid, req.user?.id || 0); //ghazi added
        const io = req.app.get("io"); //ghazi added
        if (io) { //ghazi added
            io.to(`room_${req.params.roomUid}`).emit("room_lucky_bag_updated", { //ghazi added
                room_uid: req.params.roomUid, //ghazi added
                claimed_by: req.user?.name || "Player", //ghazi added
                reward: result.reward //ghazi added
            }); //ghazi added
        } //ghazi added
        return res.status(200).json({ success: true, data: result }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to grab lucky bag", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// POST /api/roomextras/:roomUid/lucky-draw //ghazi added
const rollLuckyDraw = async (req, res) => { //ghazi added
    try { //ghazi added
        const mults = [2, 5, 10, 25, 50]; //ghazi added
        const multiplier = mults[Math.floor(Math.random() * mults.length)]; //ghazi added
        return res.status(200).json({ success: true, data: { multiplier } }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Lucky draw failed", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/backpack //ghazi added
const listUserBackpack = async (req, res) => { //ghazi added
    try { //ghazi added
        const items = await getUserBackpack(req.user?.id || 0); //ghazi added
        return res.status(200).json({ success: true, data: items }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load backpack", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/:roomUid/settings //ghazi added
const fetchRoomSettings = async (req, res) => { //ghazi added
    try { //ghazi added
        const data = await getRoomSettings(req.params.roomUid); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to fetch settings", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// PATCH /api/roomextras/:roomUid/settings //ghazi added
const patchRoomSettings = async (req, res) => { //ghazi added
    try { //ghazi added
        const { roomUid } = req.params; //ghazi added
        const updated = await updateRoomSettings(roomUid, req.body); //ghazi added
        if (req.body?.action_label) { //ghazi added
            await addAdminRecord(roomUid, req.user?.id, req.user?.name, req.body.action_label); //ghazi added
        } //ghazi added
        const io = req.app.get("io"); //ghazi added
        if (io) { //ghazi added
            io.to(`room_${roomUid}`).emit("room_settings_updated", { room_uid: roomUid, settings: updated }); //ghazi added
        } //ghazi added
        return res.status(200).json({ success: true, data: updated }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to update settings", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// PATCH /api/roomextras/:roomUid/rename //ghazi added
const renameRoom = async (req, res) => { //ghazi added
    try { //ghazi added
        const { roomUid } = req.params; //ghazi added
        const roomName = typeof req.body?.room_name === "string" ? req.body.room_name.trim() : ""; //ghazi added
        if (!roomName) { //ghazi added
            return res.status(400).json({ success: false, message: "room_name is required" }); //ghazi added
        } //ghazi added
        await pool.query(`UPDATE rooms SET room_name = $1, updated_at = CURRENT_TIMESTAMP WHERE room_uid = $2`, [roomName, roomUid]); //ghazi added
        await addAdminRecord(roomUid, req.user?.id, req.user?.name, `Renamed room to "${roomName}"`); //ghazi added
        const io = req.app.get("io"); //ghazi added
        if (io) { //ghazi added
            io.to(`room_${roomUid}`).emit("room_settings_updated", { room_uid: roomUid, room_name: roomName }); //ghazi added
        } //ghazi added
        return res.status(200).json({ success: true, data: { room_uid: roomUid, room_name: roomName } }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to rename room", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/:roomUid/admin-records //ghazi added
const listAdminRecords = async (req, res) => { //ghazi added
    try { //ghazi added
        const data = await getAdminRecords(req.params.roomUid); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load admin records", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/:roomUid/admin-permissions //ghazi added
const listAdminPermissions = async (req, res) => { //ghazi added
    try { //ghazi added
        const data = await getAdminPermissions(req.params.roomUid); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load admin permissions", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// PATCH /api/roomextras/:roomUid/admin-permissions //ghazi added
const patchAdminPermission = async (req, res) => { //ghazi added
    try { //ghazi added
        const { roomUid } = req.params; //ghazi added
        const { user_id } = req.body; //ghazi added
        if (!user_id) { //ghazi added
            return res.status(400).json({ success: false, message: "user_id is required" }); //ghazi added
        } //ghazi added
        const data = await upsertAdminPermission(roomUid, Number(user_id), req.body); //ghazi added
        await addAdminRecord(roomUid, req.user?.id, req.user?.name, `Updated admin permissions for #${user_id}`); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to update admin permissions", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// GET /api/roomextras/activities //ghazi added
const listActivities = async (req, res) => { //ghazi added
    try { //ghazi added
        const data = await getRoomActivities(req.user?.id || 0); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to load activities", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

// POST /api/roomextras/activities/:activityId/subscribe //ghazi added
const subscribeActivity = async (req, res) => { //ghazi added
    try { //ghazi added
        const data = await toggleActivitySubscribe(Number(req.params.activityId), req.user?.id || 0); //ghazi added
        return res.status(200).json({ success: true, data }); //ghazi added
    } catch (err) { //ghazi added
        return res.status(500).json({ success: false, message: "Failed to update subscription", error: err.message }); //ghazi added
    } //ghazi added
}; //ghazi added

module.exports = { //ghazi added
    listGifts, //ghazi added
    sendRoomGift, //ghazi added
    listRoomSponsors, //ghazi added
    grabRoomLuckyBag, //ghazi added
    rollLuckyDraw, //ghazi added
    listUserBackpack, //ghazi added
    fetchRoomSettings, //ghazi added
    patchRoomSettings, //ghazi added
    renameRoom, //ghazi added
    listAdminRecords, //ghazi added
    listAdminPermissions, //ghazi added
    patchAdminPermission, //ghazi added
    listActivities, //ghazi added
    subscribeActivity //ghazi added
}; //ghazi added
