const pool = require("../../config/connection"); //ghazi added

// ===================================================== //ghazi added
// ROOM GIFTS, BACKPACK, LUCKY BAGS & SPONSORS MODULE    //ghazi added
// ===================================================== //ghazi added
const DEFAULT_GIFTS = [ //ghazi added
    { id: "rose", name: "Rose Bouquet", icon: "🌹", coins: 10, tier: "Basic", category: "HOT", asset_key: "rose" }, //ghazi added
    { id: "ring", name: "Diamond Ring", icon: "💍", coins: 99, tier: "CP", category: "Token", asset_key: "ring" }, //ghazi added
    { id: "watch", name: "Gold Watch", icon: "⌚", coins: 199, tier: "Bond", category: "Token", asset_key: "watch" }, //ghazi added
    { id: "blindbox", name: "Blind Box", icon: "🎁", coins: 50, tier: "Box", category: "Lucky", asset_key: "blindbox" }, //ghazi added
    { id: "crown", name: "Royal Crown", icon: "👑", coins: 299, tier: "Salute Lv.1", category: "VIP", asset_key: "crown" }, //ghazi added
    { id: "rocket", name: "Space Rocket", icon: "🚀", coins: 500, tier: "Salute Lv.2", category: "World", asset_key: "rocket" }, //ghazi added
    { id: "car", name: "Hyper Car", icon: "🏎️", coins: 999, tier: "Salute Lv.3", category: "World", asset_key: "car" }, //ghazi added
    { id: "trophy", name: "Champion Cup", icon: "🏆", coins: 1500, tier: "World Float", category: "VIP", asset_key: "trophy" } //ghazi added
]; //ghazi added

(async () => { //ghazi added
    try { //ghazi added
        await pool.query(`
            CREATE TABLE IF NOT EXISTS gift_catalog (
                id VARCHAR(60) PRIMARY KEY,
                name VARCHAR(120) NOT NULL,
                icon VARCHAR(16) NOT NULL DEFAULT '🎁',
                coins INT NOT NULL,
                tier VARCHAR(40) DEFAULT 'Basic',
                category VARCHAR(30) DEFAULT 'HOT',
                asset_key VARCHAR(60) NOT NULL,
                active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_gift_transactions (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NOT NULL,
                sender_id INT NOT NULL,
                sender_name VARCHAR(120) DEFAULT 'Player',
                recipient_label VARCHAR(120) DEFAULT 'Host',
                gift_id VARCHAR(60) NOT NULL,
                gift_name VARCHAR(120) NOT NULL,
                qty INT NOT NULL DEFAULT 1,
                total_coins INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_gift_backpack (
                id SERIAL PRIMARY KEY,
                user_id INT NOT NULL,
                gift_id VARCHAR(60) NOT NULL,
                qty INT NOT NULL DEFAULT 1,
                expires_at TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        await pool.query(`
            CREATE TABLE IF NOT EXISTS room_lucky_bags (
                id SERIAL PRIMARY KEY,
                room_uid VARCHAR(60) NOT NULL,
                creator_id INT NOT NULL,
                total_coins INT NOT NULL,
                remaining_coins INT NOT NULL,
                slots_left INT NOT NULL DEFAULT 5,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `); //ghazi added

        for (const g of DEFAULT_GIFTS) { //ghazi added
            await pool.query( //ghazi added
                `INSERT INTO gift_catalog (id, name, icon, coins, tier, category, asset_key)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 ON CONFLICT (id) DO NOTHING`, //ghazi added
                [g.id, g.name, g.icon, g.coins, g.tier, g.category, g.asset_key] //ghazi added
            ); //ghazi added
        } //ghazi added
        console.log("Room gift tables ready"); //ghazi added
    } catch (err) { //ghazi added
        console.error("Error creating room gift tables:", err.message); //ghazi added
    } //ghazi added
})(); //ghazi added

const getGiftCatalog = async () => { //ghazi added
    const res = await pool.query(`SELECT * FROM gift_catalog WHERE active = TRUE ORDER BY coins ASC`); //ghazi added
    return res.rows; //ghazi added
}; //ghazi added

const getGiftById = async (giftId) => { //ghazi added
    const res = await pool.query(`SELECT * FROM gift_catalog WHERE id = $1 LIMIT 1`, [giftId]); //ghazi added
    return res.rows[0] || null; //ghazi added
}; //ghazi added

const recordGiftTransaction = async ({ room_uid, sender_id, sender_name, recipient_label, gift_id, gift_name, qty, total_coins }) => { //ghazi added
    const res = await pool.query( //ghazi added
        `INSERT INTO room_gift_transactions
         (room_uid, sender_id, sender_name, recipient_label, gift_id, gift_name, qty, total_coins)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`, //ghazi added
        [room_uid, sender_id, sender_name || "Player", recipient_label || "Host", gift_id, gift_name, qty, total_coins] //ghazi added
    ); //ghazi added
    return res.rows[0]; //ghazi added
}; //ghazi added

const getRoomSponsors = async (roomUid) => { //ghazi added
    const res = await pool.query( //ghazi added
        `SELECT sender_id, MAX(sender_name) AS name, SUM(total_coins)::INT AS coins
         FROM room_gift_transactions
         WHERE room_uid = $1
         GROUP BY sender_id
         ORDER BY coins DESC
         LIMIT 20`, //ghazi added
        [roomUid] //ghazi added
    ); //ghazi added
    return res.rows.map((r, idx) => ({ //ghazi added
        userId: r.sender_id, //ghazi added
        name: r.name || `Player #${r.sender_id}`, //ghazi added
        coins: Number(r.coins), //ghazi added
        tier: idx === 0 ? "boss" : idx === 1 ? "star" : "vip", //ghazi added
        avatarInitial: (r.name || "P").charAt(0).toUpperCase() //ghazi added
    })); //ghazi added
}; //ghazi added

const grabLuckyBag = async (roomUid, userId) => { //ghazi added
    const client = await pool.connect(); //ghazi added
    try { //ghazi added
        await client.query("BEGIN"); //ghazi added
        const bagRes = await client.query( //ghazi added
            `SELECT * FROM room_lucky_bags
             WHERE room_uid = $1 AND slots_left > 0 AND remaining_coins > 0
             ORDER BY created_at DESC LIMIT 1 FOR UPDATE`, //ghazi added
            [roomUid] //ghazi added
        ); //ghazi added
        let reward = 0; //ghazi added
        if (bagRes.rows.length > 0) { //ghazi added
            const bag = bagRes.rows[0]; //ghazi added
            reward = bag.slots_left === 1 ? bag.remaining_coins : Math.max(10, Math.floor(bag.remaining_coins / bag.slots_left)); //ghazi added
            await client.query( //ghazi added
                `UPDATE room_lucky_bags
                 SET remaining_coins = remaining_coins - $1, slots_left = slots_left - 1
                 WHERE id = $2`, //ghazi added
                [reward, bag.id] //ghazi added
            ); //ghazi added
        } else { //ghazi added
            reward = 75; //ghazi added
        } //ghazi added
        await client.query("COMMIT"); //ghazi added
        return { reward, userId }; //ghazi added
    } catch (err) { //ghazi added
        await client.query("ROLLBACK"); //ghazi added
        throw err; //ghazi added
    } finally { //ghazi added
        client.release(); //ghazi added
    } //ghazi added
}; //ghazi added

const getUserBackpack = async (userId) => { //ghazi added
    const res = await pool.query( //ghazi added
        `SELECT b.*, g.name, g.icon, g.coins, g.tier, g.category
         FROM user_gift_backpack b
         LEFT JOIN gift_catalog g ON g.id = b.gift_id
         WHERE b.user_id = $1 AND b.qty > 0
         ORDER BY b.expires_at ASC NULLS LAST`, //ghazi added
        [userId] //ghazi added
    ); //ghazi added
    return res.rows; //ghazi added
}; //ghazi added

module.exports = { //ghazi added
    getGiftCatalog, //ghazi added
    getGiftById, //ghazi added
    recordGiftTransaction, //ghazi added
    getRoomSponsors, //ghazi added
    grabLuckyBag, //ghazi added
    getUserBackpack //ghazi added
}; //ghazi added
