/**
 * Real-time multiplayer game server (Ludo, Chess, Domino, Jakaro).
 *
 * Server authoritative: clients only send the key of a legal move; the server
 * validates it, applies it, runs turn timers / bots and pushes per-player views.
 *
 * Client → server
 *   game:hello   { token }                       authenticate this socket (JWT from login)
 *   game:quick   { game, seats }                 join quick-match queue
 *   game:create  { game, seats }                 create a private table (returns invite code)
 *   game:join    { code }                        join a private table by code
 *   game:start   { tableId }                     host starts private table (empty seats → bots)
 *   game:leave   { tableId }                     leave lobby / quit match
 *   game:move    { tableId, key }                play a legal move
 *   game:emoji   { tableId, emoji }              quick reaction
 *   game:resync  {}                              resend current table after reconnect
 *   game:stats   {}                              players currently in games, per game
 * Server → client
 *   game:update  full table payload (lobby info + my view + my legal moves)
 *   game:emoji   { tableId, seat, emoji }
 */

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const pool = require("../config/connection");

const ENGINES = {
    ludo: require("./engines/ludo"),
    chess: require("./engines/chess"),
    domino: require("./engines/domino"),
    jakaro: require("./engines/jakaro"),
};

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key";
const QUICK_FILL_MS = 12000; // quick match: fill empty seats with bots after this wait
const BOT_DELAY_MS = [700, 1500];
const FINISHED_TTL_MS = 60000;
const MAX_AFK_TIMEOUTS = 2;
const ALLOWED_EMOJI = ["😀", "😂", "😎", "😡", "😭", "👍", "👏", "🔥", "💩", "❤️", "🎉", "🤔", "GG", "Hurry up!", "Nice move!", "Oops!"];

const BOT_NAMES = ["Fahad", "Noura", "Saad", "Layla", "Omar", "Reem", "Yousef", "Huda", "Khalid", "Sara", "Majed", "Lulu"];
const BOT_AVATARS = [
    "/avatars/cap-boy.webp", "/avatars/smiling-girl.webp", "/avatars/glasses-boy.webp", "/avatars/pink-hijab-girl.webp",
    "/avatars/bearded-guy.webp", "/avatars/teal-hijab-girl.webp", "/avatars/curly-boy.webp", "/avatars/bow-girl.webp",
];

const tables = new Map(); // tableId -> table
const userTable = new Map(); // userId -> tableId
const codes = new Map(); // invite code -> tableId

const rand = (a, b) => a + Math.floor(Math.random() * (b - a));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function makeCode() {
    let code;
    do code = String(rand(100000, 999999)); while (codes.has(code));
    return code;
}

async function loadProfile(userId) {
    try {
        const { rows } = await pool.query("SELECT id, user_uid, name, profile_image FROM users WHERE id = $1", [userId]);
        return rows[0] || null;
    } catch (err) {
        return null;
    }
}

function makeBot(seat, table) {
    const used = new Set(table.players.filter(Boolean).map((p) => p.name));
    const name = BOT_NAMES.find((n) => !used.has(n)) || `Player ${seat + 1}`;
    return { seat, userId: null, name, avatar: pick(BOT_AVATARS), bot: true, online: true, afk: 0 };
}

function publicPlayer(p) {
    if (!p) return null;
    return { seat: p.seat, userId: p.userId, name: p.name, avatar: p.avatar, bot: !!p.bot, online: !!p.online, left: !!p.left };
}

function initGameSocket(io) {
    // ---------------------------------------------------------------- helpers
    const engineOf = (t) => ENGINES[t.game];

    function payloadFor(t, userId, events) {
        const engine = engineOf(t);
        const me = t.players.find((p) => p && p.userId === userId);
        const seat = me ? me.seat : -1;
        const base = {
            tableId: t.id,
            game: t.game,
            code: t.private ? t.code : null,
            private: t.private,
            hostId: t.hostId,
            status: t.status,
            seatsCount: t.seatsCount,
            players: t.players.map(publicPlayer),
            mySeat: seat,
            fillAt: t.fillAt || null,
            seq: t.seq,
            serverNow: Date.now(),
        };
        if (t.status === "waiting") return base;
        const state = t.state;
        return {
            ...base,
            turnSeat: state.result ? null : engine.currentSeat(state),
            deadline: t.deadline,
            turnMs: engine.turnMs,
            clocks: t.clocks || null,
            view: engine.view(state, seat),
            legal: t.status === "playing" && me && !me.bot ? engine.legalMoves(state, seat) : [],
            events: events || [],
            result: state.result
                ? { ...state.result, rewards: t.rewards || {} }
                : null,
        };
    }

    function broadcast(t, events) {
        for (const p of t.players) {
            if (p && p.userId && !p.left) io.to(`gu_${p.userId}`).emit("game:update", payloadFor(t, p.userId, events));
        }
    }

    function detach(userId, tableId) {
        if (userTable.get(userId) === tableId) userTable.delete(userId);
    }

    function destroy(t) {
        clearTimeout(t.timer);
        clearTimeout(t.fillTimer);
        tables.delete(t.id);
        if (t.code) codes.delete(t.code);
        t.players.forEach((p) => p && p.userId && detach(p.userId, t.id));
    }

    function humans(t) {
        return t.players.filter((p) => p && !p.bot && !p.left);
    }

    function createTable(game, seatsCount, isPrivate, hostId) {
        const id = crypto.randomUUID();
        const t = {
            id,
            game,
            seatsCount,
            private: isPrivate,
            code: isPrivate ? makeCode() : null,
            hostId,
            status: "waiting",
            players: new Array(seatsCount).fill(null),
            state: null,
            seq: 0,
            createdAt: Date.now(),
        };
        if (t.code) codes.set(t.code, id);
        tables.set(id, t);
        return t;
    }

    function seatUser(t, user) {
        const free = t.players.findIndex((p) => !p);
        if (free < 0) return false;
        t.players[free] = { seat: free, userId: user.id, name: user.name, avatar: user.avatar, bot: false, online: true, afk: 0 };
        userTable.set(user.id, t.id);
        return true;
    }

    function startTable(t) {
        if (t.status !== "waiting") return;
        clearTimeout(t.fillTimer);
        t.fillAt = null;
        for (let s = 0; s < t.seatsCount; s++) if (!t.players[s]) t.players[s] = makeBot(s, t);
        // random seating so first move / white is fair
        const order = t.players.slice().sort(() => Math.random() - 0.5);
        t.players = order.map((p, i) => ({ ...p, seat: i }));
        const engine = engineOf(t);
        t.state = engine.create(t.seatsCount);
        if (engine.clockMs) t.clocks = new Array(t.seatsCount).fill(engine.clockMs);
        t.status = "playing";
        t.seq += 1;
        schedule(t);
        broadcast(t, [{ type: "start" }]);
    }

    function finish(t) {
        clearTimeout(t.timer);
        t.status = "finished";
        t.deadline = null;
        const winners = (t.state.result && t.state.result.winners) || [];
        t.rewards = {};
        t.players.forEach((p) => {
            if (!p) return;
            t.rewards[p.seat] = winners.includes(p.seat) ? 200 * (t.seatsCount - 1) : t.state.result.draw ? 50 : 0;
        });
        t.players.forEach((p) => p && p.userId && detach(p.userId, t.id));
        setTimeout(() => destroy(t), FINISHED_TTL_MS);
    }

    function schedule(t) {
        clearTimeout(t.timer);
        if (t.status !== "playing") return;
        const engine = engineOf(t);
        const seat = engine.currentSeat(t.state);
        const p = t.players[seat];
        const now = Date.now();
        t.turnStart = now;
        t.deadline = engine.clockMs ? now + t.clocks[seat] : now + engine.turnMs;

        if (p.bot || p.left || p.afk >= MAX_AFK_TIMEOUTS) {
            if (engine.timeoutLoses && !p.bot && !p.left) {
                // chess: an AFK human still burns their own clock
                t.timer = setTimeout(() => onTimeout(t, seat), t.deadline - now);
                return;
            }
            t.timer = setTimeout(() => botAct(t, seat), rand(BOT_DELAY_MS[0], BOT_DELAY_MS[1]));
        } else {
            t.timer = setTimeout(() => onTimeout(t, seat), t.deadline - now + 300);
        }
    }

    function apply(t, seat, move) {
        const engine = engineOf(t);
        if (engine.clockMs && t.clocks) {
            t.clocks[seat] = Math.max(0, t.clocks[seat] - (Date.now() - t.turnStart));
        }
        const { state, events } = engine.applyMove(t.state, seat, move);
        t.state = state;
        t.seq += 1;
        if (state.result) finish(t);
        else schedule(t);
        broadcast(t, events);
    }

    function botAct(t, seat) {
        if (t.status !== "playing") return;
        const engine = engineOf(t);
        if (engine.currentSeat(t.state) !== seat) return;
        const move = engine.botMove(t.state, seat);
        if (!move) return;
        try {
            apply(t, seat, move);
        } catch (err) {
            console.error(`[games] bot move failed (${t.game}):`, err.message);
        }
    }

    function onTimeout(t, seat) {
        if (t.status !== "playing") return;
        const engine = engineOf(t);
        if (engine.currentSeat(t.state) !== seat) return;
        const p = t.players[seat];
        if (engine.timeoutLoses) {
            t.clocks[seat] = 0;
            t.state = engine.forfeit(t.state, seat, `${p.name} ran out of time`);
            t.seq += 1;
            finish(t);
            broadcast(t, [{ type: "timeout", seat }]);
            return;
        }
        p.afk = (p.afk || 0) + 1;
        botAct(t, seat);
    }

    function leaveTable(userId, t, reason) {
        const p = t.players.find((x) => x && x.userId === userId);
        if (!p) return;
        detach(userId, t.id);
        if (t.status === "waiting") {
            t.players[p.seat] = null;
            if (humans(t).length === 0) destroy(t);
            else {
                if (t.hostId === userId) t.hostId = humans(t)[0].userId;
                t.seq += 1;
                broadcast(t);
            }
            return;
        }
        if (t.status === "playing") {
            const engine = engineOf(t);
            p.left = true;
            p.online = false;
            if (t.seatsCount === 2 || engine.id === "chess") {
                t.state = engine.forfeit(t.state, p.seat, reason || `${p.name} left the game`);
                t.seq += 1;
                finish(t);
                broadcast(t, [{ type: "left", seat: p.seat }]);
                return;
            }
            // multi-player: a bot takes over the seat
            t.seq += 1;
            if (humans(t).length === 0) return destroy(t);
            if (engine.currentSeat(t.state) === p.seat) schedule(t);
            broadcast(t, [{ type: "left", seat: p.seat }]);
        }
    }

    function currentTableOf(userId) {
        const id = userTable.get(userId);
        const t = id && tables.get(id);
        if (!t) {
            userTable.delete(userId);
            return null;
        }
        return t;
    }

    function validGame(game, seats) {
        const engine = ENGINES[game];
        if (!engine) return null;
        const n = Number(seats) || engine.defaultSeats;
        return engine.seatOptions.includes(n) ? n : engine.defaultSeats;
    }

    // ---------------------------------------------------------------- sockets
    io.on("connection", (socket) => {
        const requireUser = (cb) => {
            if (!socket.data.gameUser) {
                if (cb) cb({ success: false, message: "Not authenticated for games. Send game:hello first." });
                return null;
            }
            return socket.data.gameUser;
        };
        const safe = (handler) => async (payload, cb) => {
            const reply = typeof cb === "function" ? cb : () => {};
            try {
                await handler(payload || {}, reply);
            } catch (err) {
                console.error("[games] handler error:", err.message);
                reply({ success: false, message: err.message });
            }
        };

        socket.on("game:hello", safe(async ({ token }, cb) => {
            let decoded;
            try {
                decoded = jwt.verify(String(token || ""), JWT_SECRET);
            } catch {
                return cb({ success: false, message: "Invalid or expired token" });
            }
            const userId = String(decoded.id);
            const profile = await loadProfile(decoded.id);
            socket.data.gameUser = {
                id: userId,
                name: (profile && profile.name) || `Player ${userId}`,
                avatar: (profile && profile.profile_image) || null,
            };
            socket.join(`gu_${userId}`);
            const t = currentTableOf(userId);
            if (t) {
                const p = t.players.find((x) => x && x.userId === userId);
                if (p) {
                    p.online = true;
                    p.afk = 0;
                }
                socket.emit("game:update", payloadFor(t, userId));
            }
            cb({ success: true, user: socket.data.gameUser, activeTableId: t ? t.id : null });
        }));

        socket.on("game:quick", safe(async ({ game, seats }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const n = validGame(game, seats);
            if (!n) return cb({ success: false, message: "Unknown game" });
            const existing = currentTableOf(user.id);
            if (existing) {
                if (existing.status === "playing" || existing.game === game) {
                    socket.emit("game:update", payloadFor(existing, user.id));
                    return cb({ success: true, tableId: existing.id, resumed: true });
                }
                leaveTable(user.id, existing);
            }
            let t = [...tables.values()].find(
                (x) => !x.private && x.status === "waiting" && x.game === game && x.seatsCount === n && x.players.some((p) => !p)
            );
            if (!t) {
                t = createTable(game, n, false, user.id);
                t.fillAt = Date.now() + QUICK_FILL_MS;
                t.fillTimer = setTimeout(() => startTable(t), QUICK_FILL_MS);
            }
            seatUser(t, user);
            t.seq += 1;
            if (t.players.every(Boolean)) startTable(t);
            else broadcast(t);
            cb({ success: true, tableId: t.id });
        }));

        socket.on("game:create", safe(async ({ game, seats }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const n = validGame(game, seats);
            if (!n) return cb({ success: false, message: "Unknown game" });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            const t = createTable(game, n, true, user.id);
            seatUser(t, user);
            t.seq += 1;
            broadcast(t);
            cb({ success: true, tableId: t.id, code: t.code });
        }));

        socket.on("game:join", safe(async ({ code }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(codes.get(String(code || "").trim()));
            if (!t) return cb({ success: false, message: "Table not found. Check the code." });
            if (t.players.some((p) => p && p.userId === user.id)) {
                socket.emit("game:update", payloadFor(t, user.id));
                return cb({ success: true, tableId: t.id });
            }
            if (t.status !== "waiting") return cb({ success: false, message: "This game has already started." });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            if (!seatUser(t, user)) return cb({ success: false, message: "Table is full." });
            t.seq += 1;
            broadcast(t);
            cb({ success: true, tableId: t.id });
        }));

        socket.on("game:start", safe(async ({ tableId }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t) return cb({ success: false, message: "Table not found" });
            if (t.hostId !== user.id) return cb({ success: false, message: "Only the host can start" });
            startTable(t);
            cb({ success: true });
        }));

        socket.on("game:leave", safe(async ({ tableId }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId) || currentTableOf(user.id);
            if (t) leaveTable(user.id, t);
            cb({ success: true });
        }));

        socket.on("game:move", safe(async ({ tableId, key }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t || t.status !== "playing") return cb({ success: false, message: "Game is not running" });
            const p = t.players.find((x) => x && x.userId === user.id && !x.left);
            if (!p) return cb({ success: false, message: "You are not seated at this table" });
            const engine = engineOf(t);
            if (engine.currentSeat(t.state) !== p.seat) return cb({ success: false, message: "Not your turn" });
            p.afk = 0;
            apply(t, p.seat, { key: String(key) });
            cb({ success: true });
        }));

        socket.on("game:emoji", safe(async ({ tableId, emoji }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t || !ALLOWED_EMOJI.includes(emoji)) return cb({ success: false });
            const p = t.players.find((x) => x && x.userId === user.id);
            if (!p) return cb({ success: false });
            const now = Date.now();
            if (p.lastEmoji && now - p.lastEmoji < 1200) return cb({ success: false, message: "Slow down" });
            p.lastEmoji = now;
            for (const q of t.players) {
                if (q && q.userId) io.to(`gu_${q.userId}`).emit("game:emoji", { tableId: t.id, seat: p.seat, emoji });
            }
            cb({ success: true });
        }));

        socket.on("game:resync", safe(async (_p, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = currentTableOf(user.id);
            if (t) socket.emit("game:update", payloadFor(t, user.id));
            cb({ success: true, tableId: t ? t.id : null });
        }));

        socket.on("game:stats", safe(async (_p, cb) => {
            const counts = { ludo: 0, chess: 0, domino: 0, jakaro: 0 };
            for (const t of tables.values()) {
                if (t.status !== "finished") counts[t.game] += humans(t).length;
            }
            cb({ success: true, counts, tables: tables.size });
        }));

        socket.on("disconnect", () => {
            const user = socket.data.gameUser;
            if (!user) return;
            const room = io.sockets.adapter.rooms.get(`gu_${user.id}`);
            if (room && room.size > 0) return; // still connected on another socket
            const t = currentTableOf(user.id);
            if (!t) return;
            if (t.status === "waiting") {
                leaveTable(user.id, t);
                return;
            }
            const p = t.players.find((x) => x && x.userId === user.id);
            if (p) {
                p.online = false;
                t.seq += 1;
                broadcast(t, [{ type: "offline", seat: p.seat }]);
            }
        });
    });
}

module.exports = initGameSocket;
module.exports.ENGINES = ENGINES;
