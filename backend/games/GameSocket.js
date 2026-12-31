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
 *   (game:quick / game:create also take { mode } — see MODE_RULES)
 *
 * Room games (inside a voice room — separate from the Game Center):
 *   game:room:create  { roomId, game, mode, asPlayer }  create a room table; creator is the UMPIRE
 *                                                        (or a player when asPlayer is true)
 *   game:room:list    { roomId }                         tables running in that room
 *   game:sit          { tableId }                        take a free seat (waiting tables)
 *   game:watch        { tableId }                        join as a viewer (text chat only, no voice)
 *   game:umpire       { tableId, action, seat? }         umpire: start | kick (seat) | end
 *   game:chat         { tableId, text }                  table chat (players, umpire, viewers)
 *   game:chat:history { tableId }
 * Game Center extras:
 *   game:create  { ..., asUmpire }               creator referees instead of playing
 *   game:live:list { game? }                     public Game Center tables to watch
 *   game:watch   { code }                        watch a private table by its code
 * Table voice (players + umpire speak, viewers listen only):
 *   game:voice:join   { tableId }                → { peers:[{userId, canSpeak, mic}] }
 *   game:voice:leave  { tableId }
 *   game:voice:signal { tableId, to, data }      WebRTC offer / answer / ice relay
 *   game:voice:mic    { tableId, on }
 * Server → client
 *   game:voice:peer   { tableId, userId, canSpeak, mic }   someone joined voice
 *   game:voice:gone   { tableId, userId }
 *   game:voice:signal { tableId, from, data }
 *   game:voice:mic    { tableId, userId, on }
 *   game:chat    { tableId, msg }
 *   game:closed  { tableId, reason }               table closed / you were removed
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

/** Which modes are offered where. "game" = Game Center, "room" = inside a voice room. */
const MODE_RULES = {
    game: { ludo: ["normal"], chess: ["normal"], domino: ["normal", "fasuly"], jakaro: ["normal", "crazy"] },
    room: { ludo: ["normal"], chess: ["normal"], domino: ["normal", "fasuly", "fifty"], jakaro: ["normal", "crazy"] }, //ghazi added
};
const CHAT_KEEP = 60;
const VIEWER_LIST_MAX = 24;

const tables = new Map(); // tableId -> table
const userTable = new Map(); // userId -> tableId (seated players)
const userWatch = new Map(); // userId -> tableId (viewers and umpires)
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
    return { seat: p.seat, userId: p.userId, name: p.name, avatar: p.avatar, bot: !!p.bot, online: !!p.online, left: !!p.left, warnings: p.warnings || 0 }; //ghazi added
}

function initGameSocket(io) {
    // ---------------------------------------------------------------- helpers
    const engineOf = (t) => ENGINES[t.game];

    const turnMsOf = (t) => {
        const engine = engineOf(t);
        return t.state && engine.turnMsFor ? engine.turnMsFor(t.state) : engine.turnMs;
    };

    function roleOf(t, userId) {
        if (t.players.some((p) => p && p.userId === userId && !p.left)) return "player";
        if (t.umpireId && t.umpireId === userId) return "umpire";
        if (t.viewers.has(userId)) return "viewer";
        return null;
    }

    function payloadFor(t, userId, events) {
        const engine = engineOf(t);
        const me = t.players.find((p) => p && p.userId === userId);
        const seat = me ? me.seat : -1;
        const role = roleOf(t, userId) || "viewer";
        const base = {
            tableId: t.id,
            game: t.game,
            mode: t.mode,
            context: t.context,
            roomId: t.roomId || null,
            code: t.private ? t.code : null,
            private: t.private,
            hostId: t.hostId,
            umpire: t.umpire || null,
            myRole: role,
            myId: String(userId), //ghazi added
            canSpeak: role === "player" || role === "umpire",
            canManage: t.umpireId === userId || t.hostId === userId, //ghazi added
            viewers: t.viewers.size,
            viewerList: [...t.viewers.values()].slice(0, VIEWER_LIST_MAX),
            openSeats: t.status === "playing" ? t.players.filter((p) => !p || p.bot || p.left).length : t.players.filter((p) => !p).length, //ghazi added
            nextSeats: t.nextSeats ? [...t.nextSeats.values()] : [], //ghazi added
            status: t.status,
            seatsCount: t.seatsCount,
            minPlayers: t.game === "domino" && t.mode !== "fasuly" ? 2 : t.seatsCount, //ghazi added
            finishVotes: t.finishVotes ? [...t.finishVotes] : [], //ghazi added
            stake: t.stake || 0, //ghazi added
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
            turnMs: turnMsOf(t),
            clocks: t.clocks || null,
            view: engine.view(state, seat),
            legal: t.status === "playing" && me && !me.bot ? engine.legalMoves(state, seat) : [],
            events: events || [],
            result: state.result
                ? { ...state.result, rewards: t.rewards || {} }
                : null,
        };
    }

    /** Everyone who should receive table traffic: seated players, the umpire and viewers. */
    function audience(t) {
        const ids = new Set();
        t.players.forEach((p) => p && p.userId && !p.left && ids.add(p.userId));
        if (t.umpireId) ids.add(t.umpireId);
        t.viewers.forEach((_, id) => ids.add(id));
        return ids;
    }

    function broadcast(t, events) {
        for (const id of audience(t)) io.to(`gu_${id}`).emit("game:update", payloadFor(t, id, events));
    }

    function unwatch(userId, t) {
        if (userWatch.get(userId) === t.id) userWatch.delete(userId);
        t.viewers.delete(userId);
        if (t.nextSeats) t.nextSeats.delete(userId); //ghazi added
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
        t.viewers.forEach((_, id) => userWatch.get(id) === t.id && userWatch.delete(id));
        if (t.umpireId && userWatch.get(t.umpireId) === t.id) userWatch.delete(t.umpireId);
    }

    function humans(t) {
        return t.players.filter((p) => p && !p.bot && !p.left);
    }

    function createTable(game, seatsCount, isPrivate, hostId, opts = {}) {
        const id = crypto.randomUUID();
        const t = {
            id,
            game,
            mode: opts.mode || "normal",
            context: opts.context || "game",
            roomId: opts.roomId || null,
            umpireId: null,
            umpire: null,
            viewers: new Map(), // userId -> { userId, name, avatar }
            nextSeats: new Map(), //ghazi added
            chat: [],
            voice: new Map(), // userId -> { canSpeak, mic }
            seatsCount,
            stake: Number(opts.stake) || 0, //ghazi added
            finishVotes: new Set(), //ghazi added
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
        t.state = engine.create(t.seatsCount, { mode: t.mode });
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
        t.deadline = engine.clockMs ? now + t.clocks[seat] : now + turnMsOf(t);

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
        voiceDrop(t, userId);
        const p = t.players.find((x) => x && x.userId === userId);
        if (!p) {
            if (t.viewers.has(userId)) {
                unwatch(userId, t);
                t.seq += 1;
                broadcast(t);
            } else if (t.umpireId === userId) {
                if (userWatch.get(userId) === t.id) userWatch.delete(userId);
                if (t.status === "waiting") {
                    // the umpire closing a room table before it starts cancels it
                    const ids = audience(t);
                    destroy(t);
                    for (const id of ids) io.to(`gu_${id}`).emit("game:closed", { tableId: t.id, reason: "The umpire closed the table" });
                    return;
                }
                t.umpireId = null;
                t.umpire = null;
                t.seq += 1;
                broadcast(t);
            }
            return;
        }
        detach(userId, t.id);
        if (t.status === "waiting") {
            t.players[p.seat] = null;
            if (humans(t).length === 0 && !t.umpireId) destroy(t);
            else {
                if (t.hostId === userId && humans(t).length) t.hostId = humans(t)[0].userId;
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
            if (humans(t).length === 0 && !t.umpireId && t.viewers.size === 0) return destroy(t);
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

    /** Validate game + mode for a context. Returns { n, mode } or null. */
    function validGame(game, seats, mode, context = "game") {
        const engine = ENGINES[game];
        if (!engine) return null;
        const allowed = (MODE_RULES[context] || MODE_RULES.game)[game] || ["normal"];
        const m = allowed.includes(mode) ? mode : allowed[0];
        const cfg = (engine.modes && engine.modes[m]) || {};
        const options = cfg.seatOptions || engine.seatOptions;
        const def = cfg.defaultSeats || engine.defaultSeats;
        const n = Number(seats) || def;
        return { n: options.includes(n) ? n : def, mode: m };
    }

    function voiceDrop(t, userId) {
        if (!t || !t.voice || !t.voice.has(userId)) return;
        t.voice.delete(userId);
        for (const id of t.voice.keys()) io.to(`gu_${id}`).emit("game:voice:gone", { tableId: t.id, userId });
    }

    function pushChat(t, msg) {
        t.chat.push(msg);
        if (t.chat.length > CHAT_KEEP) t.chat.splice(0, t.chat.length - CHAT_KEEP);
        for (const id of audience(t)) io.to(`gu_${id}`).emit("game:chat", { tableId: t.id, msg });
    }

    function tableSummary(t) {
        return {
            tableId: t.id,
            game: t.game,
            mode: t.mode,
            status: t.status,
            seatsCount: t.seatsCount,
            minPlayers: t.game === "domino" && t.mode !== "fasuly" ? 2 : t.seatsCount, //ghazi added
            finishVotes: t.finishVotes ? [...t.finishVotes] : [], //ghazi added
            stake: t.stake || 0, //ghazi added
            players: t.players.map(publicPlayer),
            umpire: t.umpire,
            viewers: t.viewers.size,
            code: t.code,
            createdAt: t.createdAt,
        };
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
            } else {
                const wt = tables.get(userWatch.get(userId));
                if (wt) socket.emit("game:update", payloadFor(wt, userId));
                else userWatch.delete(userId);
            }
            cb({ success: true, user: socket.data.gameUser, activeTableId: t ? t.id : null });
        }));

        socket.on("game:quick", safe(async ({ game, seats, mode, stake }, cb) => { //ghazi added
            const user = requireUser(cb);
            if (!user) return;
            const v = validGame(game, seats, mode, "game");
            if (!v) return cb({ success: false, message: "Unknown game" });
            const n = v.n;
            const stakeAmt = Math.max(0, Number(stake) || 0); //ghazi added
            const existing = currentTableOf(user.id);
            if (existing) {
                if (existing.status === "playing" || existing.game === game) {
                    socket.emit("game:update", payloadFor(existing, user.id));
                    return cb({ success: true, tableId: existing.id, resumed: true });
                }
                leaveTable(user.id, existing);
            }
            const watchingQ = tables.get(userWatch.get(user.id));
            if (watchingQ) leaveTable(user.id, watchingQ);
            let t = [...tables.values()].find(
                (x) => !x.private && x.status === "waiting" && x.game === game && x.mode === v.mode && x.seatsCount === n && (x.stake || 0) === stakeAmt && x.players.some((p) => !p) //ghazi added
            );
            if (!t) {
                t = createTable(game, n, false, user.id, { mode: v.mode, context: "game", stake: stakeAmt }); //ghazi added
                t.fillAt = Date.now() + QUICK_FILL_MS;
                t.fillTimer = setTimeout(() => startTable(t), QUICK_FILL_MS);
            }
            seatUser(t, user);
            t.seq += 1;
            if (t.players.every(Boolean)) startTable(t);
            else broadcast(t);
            cb({ success: true, tableId: t.id });
        }));

        socket.on("game:create", safe(async ({ game, seats, mode, asUmpire }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const v = validGame(game, seats, mode, "game");
            if (!v) return cb({ success: false, message: "Unknown game" });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            const watching = tables.get(userWatch.get(user.id));
            if (watching) leaveTable(user.id, watching);
            const t = createTable(game, v.n, true, user.id, { mode: v.mode, context: "game" });
            if (asUmpire) {
                t.umpireId = user.id;
                t.umpire = { userId: user.id, name: user.name, avatar: user.avatar };
                userWatch.set(user.id, t.id);
            } else {
                seatUser(t, user);
            }
            t.seq += 1;
            broadcast(t);
            cb({ success: true, tableId: t.id, code: t.code });
        }));

        socket.on("game:lookup", safe(async ({ code }, cb) => { //ghazi added
            const user = requireUser(cb); //ghazi added
            if (!user) return; //ghazi added
            const t = tables.get(codes.get(String(code || "").trim())); //ghazi added
            if (!t) return cb({ success: false, message: "Table not found. Check the code." }); //ghazi added
            const myRole = roleOf(t, user.id); //ghazi added
            const canPlay = t.status === "waiting" && t.players.some((p) => !p); //ghazi added
            const existing = currentTableOf(user.id); //ghazi added
            const inMatch = !!(existing && existing.id !== t.id && existing.status === "playing"); //ghazi added
            cb({ success: true, tableId: t.id, game: t.game, mode: t.mode, stake: t.stake || 0, context: t.context, myRole, canPlay, inMatch }); //ghazi added
        })); //ghazi added

        socket.on("game:bots", safe(async ({ tableId }, cb) => { //ghazi added
            const user = requireUser(cb); //ghazi added
            if (!user) return; //ghazi added
            const t = tables.get(tableId); //ghazi added
            if (!t) return cb({ success: false, message: "Table not found" }); //ghazi added
            if (t.hostId !== user.id) return cb({ success: false, message: "Only the host can start with bots" }); //ghazi added
            startTable(t); //ghazi added
            cb({ success: true, tableId: t.id }); //ghazi added
        })); //ghazi added

        socket.on("game:match", safe(async ({ tableId }, cb) => { //ghazi added
            const user = requireUser(cb); //ghazi added
            if (!user) return; //ghazi added
            const t = tables.get(tableId); //ghazi added
            if (!t || t.status !== "waiting") return cb({ success: false, message: "Table is not waiting" }); //ghazi added
            if (t.hostId !== user.id) return cb({ success: false, message: "Only the host can open the table" }); //ghazi added
            t.private = false; //ghazi added
            t.seq += 1; //ghazi added
            broadcast(t); //ghazi added
            cb({ success: true, tableId: t.id }); //ghazi added
        })); //ghazi added

        socket.on("game:finish", safe(async ({ tableId, cancel }, cb) => { //ghazi added
            const user = requireUser(cb); //ghazi added
            if (!user) return; //ghazi added
            const t = tables.get(tableId); //ghazi added
            if (!t || t.status !== "playing") return cb({ success: false, message: "Game is not running" }); //ghazi added
            const p = t.players.find((x) => x && x.userId === user.id && !x.left); //ghazi added
            if (!p) return cb({ success: false, message: "You are not seated at this table" }); //ghazi added
            const engine = engineOf(t); //ghazi added
            if (typeof engine.finishNow !== "function") return cb({ success: false, message: "This mode cannot be ended early by vote" }); //ghazi added
            if (!t.finishVotes) t.finishVotes = new Set(); //ghazi added
            if (cancel) t.finishVotes.delete(p.seat); //ghazi added
            else t.finishVotes.add(p.seat); //ghazi added
            const activeHumans = humans(t).map((h) => h.seat); //ghazi added
            const allAgreed = activeHumans.length > 0 && activeHumans.every((s) => t.finishVotes.has(s)); //ghazi added
            if (allAgreed) { //ghazi added
                t.state = engine.finishNow(t.state); //ghazi added
                finish(t); //ghazi added
            } //ghazi added
            t.seq += 1; //ghazi added
            broadcast(t); //ghazi added
            cb({ success: true, finished: allAgreed }); //ghazi added
        })); //ghazi added

        socket.on("game:join", safe(async ({ code, stake }, cb) => { //ghazi added
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(codes.get(String(code || "").trim()));
            if (!t) return cb({ success: false, message: "Table not found. Check the code." });
            if ((t.stake || 0) > 0 && Number(stake || 0) !== t.stake && !t.players.some((p) => p && p.userId === user.id)) { //ghazi added
                return cb({ success: false, message: `This Battle requires ${t.stake} coins.` }); //ghazi added
            } //ghazi added
            if (t.players.some((p) => p && p.userId === user.id)) {
                socket.emit("game:update", payloadFor(t, user.id));
                return cb({ success: true, tableId: t.id });
            }
            if (t.umpireId === user.id) {
                socket.emit("game:update", payloadFor(t, user.id));
                return cb({ success: true, tableId: t.id });
            }
            if (t.status !== "waiting") return cb({ success: false, message: "This game has already started — you can watch it." });
            if (!t.players.some((p) => !p)) return cb({ success: false, message: "Table is full — you can watch it." });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            const watchingJ = tables.get(userWatch.get(user.id));
            if (watchingJ && watchingJ !== t) leaveTable(user.id, watchingJ);
            if (t.viewers.has(user.id)) unwatch(user.id, t);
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
            if (t.hostId !== user.id && t.umpireId !== user.id) return cb({ success: false, message: "Only the host or umpire can start" });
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

        // ------------------------------------------------------------ room games
        socket.on("game:room:create", safe(async ({ roomId, game, mode, asPlayer, seats }, cb) => { //ghazi added
            const user = requireUser(cb);
            if (!user) return;
            const rid = String(roomId || "").trim();
            if (!rid) return cb({ success: false, message: "Missing room" });
            const v = validGame(game, seats || (game === "chess" ? 2 : 4), mode, "room"); //ghazi added
            if (!v) return cb({ success: false, message: "Unknown game" });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            const watching = tables.get(userWatch.get(user.id));
            if (watching) leaveTable(user.id, watching);
            const t = createTable(game, v.n, true, user.id, { mode: v.mode, context: "room", roomId: rid });
            if (asPlayer) {
                seatUser(t, user);
            } else {
                t.umpireId = user.id;
                t.umpire = { userId: user.id, name: user.name, avatar: user.avatar };
                userWatch.set(user.id, t.id);
            }
            t.seq += 1;
            broadcast(t);
            cb({ success: true, tableId: t.id, code: t.code });
        }));

        socket.on("game:room:list", safe(async ({ roomId }, cb) => {
            const rid = String(roomId || "").trim();
            const list = [...tables.values()]
                .filter((t) => t.context === "room" && t.roomId === rid)
                .sort((a, b) => b.createdAt - a.createdAt)
                .map(tableSummary);
            cb({ success: true, tables: list });
        }));

        socket.on("game:sit", safe(async ({ tableId, cancel }, cb) => { //ghazi added
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t) return cb({ success: false, message: "Table not found" });
            if (t.players.some((p) => p && p.userId === user.id && !p.left)) { //ghazi added
                socket.emit("game:update", payloadFor(t, user.id));
                return cb({ success: true, tableId: t.id });
            }
            if (t.umpireId === user.id) return cb({ success: false, message: "The umpire cannot take a player seat." });
            if (t.status === "playing") { //ghazi added
                if (!t.nextSeats) t.nextSeats = new Map(); //ghazi added
                if (cancel) { //ghazi added
                    t.nextSeats.delete(user.id); //ghazi added
                    t.seq += 1; //ghazi added
                    broadcast(t); //ghazi added
                    return cb({ success: true, tableId: t.id }); //ghazi added
                } //ghazi added
                const open = t.players.filter((p) => !p || p.bot || p.left).length; //ghazi added
                if (t.nextSeats.has(user.id)) return cb({ success: true, tableId: t.id }); //ghazi added
                if (t.nextSeats.size >= open) return cb({ success: false, message: "All seats for the next game are taken." }); //ghazi added
                t.nextSeats.set(user.id, { userId: user.id, name: user.name, avatar: user.avatar }); //ghazi added
                t.seq += 1; //ghazi added
                broadcast(t); //ghazi added
                return cb({ success: true, tableId: t.id }); //ghazi added
            } //ghazi added
            if (t.status !== "waiting") return cb({ success: false, message: "The match already ended." }); //ghazi added
            if (!t.players.some((p) => !p)) return cb({ success: false, message: "All seats are taken — you can watch." });
            const existing = currentTableOf(user.id);
            if (existing) leaveTable(user.id, existing);
            if (t.viewers.has(user.id)) unwatch(user.id, t);
            seatUser(t, user);
            t.seq += 1;
            broadcast(t);
            cb({ success: true, tableId: t.id });
        }));

        socket.on("game:watch", safe(async ({ tableId, code }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId || codes.get(String(code || "").trim()));
            if (!t) return cb({ success: false, message: "Table not found" });
            if (!roleOf(t, user.id)) {
                const prev = tables.get(userWatch.get(user.id));
                if (prev && prev !== t) leaveTable(user.id, prev);
                t.viewers.set(user.id, { userId: user.id, name: user.name, avatar: user.avatar });
                userWatch.set(user.id, t.id);
                t.seq += 1;
                broadcast(t);
            } else {
                socket.emit("game:update", payloadFor(t, user.id));
            }
            cb({ success: true, tableId: t.id, role: roleOf(t, user.id) });
        }));

        socket.on("game:umpire", safe(async ({ tableId, action, seat, userId }, cb) => { //ghazi added
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t) return cb({ success: false, message: "Table not found" });
            const isUmpire = t.umpireId === user.id; //ghazi added
            const isManager = isUmpire || t.hostId === user.id; //ghazi added
            if (action === "claim") { //ghazi added
                if (t.hostId !== user.id || !t.private || t.status !== "waiting") return cb({ success: false, message: "Cannot claim umpire here" }); //ghazi added
                const seated = t.players.find((p) => p && p.userId === user.id); //ghazi added
                if (seated) { //ghazi added
                    t.players[seated.seat] = null; //ghazi added
                    detach(user.id, t.id); //ghazi added
                } //ghazi added
                t.umpireId = user.id; //ghazi added
                t.umpire = { userId: user.id, name: user.name, avatar: user.avatar }; //ghazi added
                userWatch.set(user.id, t.id); //ghazi added
                t.seq += 1; //ghazi added
                broadcast(t); //ghazi added
                return cb({ success: true }); //ghazi added
            } //ghazi added
            if (!isManager) return cb({ success: false, message: "Only the umpire or room host can do that" }); //ghazi added
            if (action === "start") {
                if (t.status !== "waiting") return cb({ success: false, message: "Already started" });
                startTable(t);
                pushChat(t, { id: crypto.randomUUID(), system: true, text: "The match was started", ts: Date.now() }); //ghazi added
                return cb({ success: true });
            }
            if (action === "kick") {
                if (t.status !== "waiting") return cb({ success: false, message: "Players can only be removed before the match" });
                const p = t.players[Number(seat)];
                if (!p) return cb({ success: false, message: "Seat is empty" });
                t.players[p.seat] = null;
                if (p.userId) {
                    voiceDrop(t, p.userId);
                    detach(p.userId, t.id);
                    io.to(`gu_${p.userId}`).emit("game:closed", { tableId: t.id, reason: "You were removed from the table" }); //ghazi added
                }
                t.seq += 1;
                broadcast(t);
                return cb({ success: true });
            }
            if (action === "seat") { //ghazi added
                const targetId = userId; //ghazi added
                const viewer = [...t.viewers.values()].find((v) => String(v.userId) === String(targetId)); //ghazi added
                if (!viewer) return cb({ success: false, message: "Viewer not found" }); //ghazi added
                if (t.status === "waiting") { //ghazi added
                    if (!t.players.some((p) => !p)) return cb({ success: false, message: "All seats are taken" }); //ghazi added
                    unwatch(viewer.userId, t); //ghazi added
                    seatUser(t, { id: viewer.userId, name: viewer.name, avatar: viewer.avatar }); //ghazi added
                    t.seq += 1; //ghazi added
                    broadcast(t); //ghazi added
                    return cb({ success: true }); //ghazi added
                } //ghazi added
                if (t.status === "playing") { //ghazi added
                    if (!t.nextSeats) t.nextSeats = new Map(); //ghazi added
                    const open = t.players.filter((p) => !p || p.bot || p.left).length; //ghazi added
                    if (t.nextSeats.size >= open) return cb({ success: false, message: "All next-game seats are taken" }); //ghazi added
                    t.nextSeats.set(viewer.userId, viewer); //ghazi added
                    t.seq += 1; //ghazi added
                    broadcast(t); //ghazi added
                    return cb({ success: true }); //ghazi added
                } //ghazi added
                return cb({ success: false, message: "Cannot assign seats right now" }); //ghazi added
            } //ghazi added
            if (action === "unseat") { //ghazi added
                if (t.nextSeats) { //ghazi added
                    for (const [k] of t.nextSeats.entries()) { //ghazi added
                        if (String(k) === String(userId)) t.nextSeats.delete(k); //ghazi added
                    } //ghazi added
                } //ghazi added
                t.seq += 1; //ghazi added
                broadcast(t); //ghazi added
                return cb({ success: true }); //ghazi added
            } //ghazi added
            if (!isUmpire) return cb({ success: false, message: "Only the umpire can do that" }); //ghazi added
            if (action === "warn") { //ghazi added
                if (t.status !== "playing") return cb({ success: false, message: "No match running" }); //ghazi added
                const p = t.players[Number(seat)]; //ghazi added
                if (!p) return cb({ success: false, message: "Player not found" }); //ghazi added
                p.warnings = (p.warnings || 0) + 1; //ghazi added
                pushChat(t, { id: crypto.randomUUID(), system: true, text: `⚠️ The umpire warned ${p.name}`, ts: Date.now() }); //ghazi added
                t.seq += 1; //ghazi added
                broadcast(t); //ghazi added
                return cb({ success: true }); //ghazi added
            } //ghazi added
            if (action === "end") {
                if (t.status !== "playing") return cb({ success: false, message: "No match running" });
                t.state = { ...t.state, result: { winners: [], draw: true, reason: "Match ended by the umpire" } };
                t.seq += 1;
                finish(t);
                broadcast(t, [{ type: "umpire-end" }]);
                return cb({ success: true });
            }
            cb({ success: false, message: "Unknown action" });
        }));

        socket.on("game:chat", safe(async ({ tableId, text }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t) return cb({ success: false, message: "Table not found" });
            const role = roleOf(t, user.id);
            if (!role) return cb({ success: false, message: "Join or watch the table to chat" });
            const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 200);
            if (!clean) return cb({ success: false });
            const now = Date.now();
            if (socket.data.lastChat && now - socket.data.lastChat < 700) return cb({ success: false, message: "Slow down" });
            socket.data.lastChat = now;
            const p = t.players.find((x) => x && x.userId === user.id);
            pushChat(t, { id: crypto.randomUUID(), userId: user.id, name: user.name, avatar: user.avatar, role, seat: p ? p.seat : -1, text: clean, ts: now });
            cb({ success: true });
        }));

        socket.on("game:chat:history", safe(async ({ tableId }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t || !roleOf(t, user.id)) return cb({ success: false, messages: [] });
            cb({ success: true, messages: t.chat });
        }));

        socket.on("game:live:list", safe(async ({ game }, cb) => {
            const list = [...tables.values()]
                .filter((t) => t.context === "game" && !t.private && t.status !== "finished" && (!game || t.game === game))
                .sort((a, b) => (a.status === b.status ? b.createdAt - a.createdAt : a.status === "playing" ? -1 : 1))
                .slice(0, 30)
                .map(tableSummary);
            cb({ success: true, tables: list });
        }));

        // ------------------------------------------------------------ table voice (WebRTC mesh signalling)
        socket.on("game:voice:join", safe(async ({ tableId }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            if (!t) return cb({ success: false, message: "Table not found" });
            const role = roleOf(t, user.id);
            if (!role) return cb({ success: false, message: "Join or watch the table first" });
            const canSpeak = role === "player" || role === "umpire";
            const peers = [...t.voice.entries()].filter(([id]) => id !== user.id).map(([userId, v]) => ({ userId, canSpeak: v.canSpeak, mic: v.mic }));
            t.voice.set(user.id, { canSpeak, mic: false });
            for (const id of t.voice.keys()) {
                if (id !== user.id) io.to(`gu_${id}`).emit("game:voice:peer", { tableId: t.id, userId: user.id, canSpeak, mic: false });
            }
            cb({ success: true, me: user.id, canSpeak, peers });
        }));

        socket.on("game:voice:leave", safe(async ({ tableId }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            voiceDrop(tables.get(tableId), user.id);
            cb({ success: true });
        }));

        socket.on("game:voice:signal", safe(async ({ tableId, to, data }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            const me = t && t.voice.get(user.id);
            const them = t && t.voice.get(String(to || ""));
            if (!me || !them) return cb({ success: false });
            if (!me.canSpeak && !them.canSpeak) return cb({ success: false }); // viewers never link to each other
            if (JSON.stringify(data || {}).length > 20000) return cb({ success: false });
            io.to(`gu_${to}`).emit("game:voice:signal", { tableId: t.id, from: user.id, data });
            cb({ success: true });
        }));

        socket.on("game:voice:mic", safe(async ({ tableId, on }, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = tables.get(tableId);
            const me = t && t.voice.get(user.id);
            if (!me) return cb({ success: false });
            if (!me.canSpeak) return cb({ success: false, message: "Viewers can only use text chat" });
            me.mic = !!on;
            for (const id of t.voice.keys()) io.to(`gu_${id}`).emit("game:voice:mic", { tableId: t.id, userId: user.id, on: me.mic });
            cb({ success: true });
        }));

        socket.on("game:resync", safe(async (_p, cb) => {
            const user = requireUser(cb);
            if (!user) return;
            const t = currentTableOf(user.id) || tables.get(userWatch.get(user.id));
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
            for (const vt of tables.values()) if (vt.voice.has(user.id)) voiceDrop(vt, user.id);
            const wt = tables.get(userWatch.get(user.id));
            if (wt && wt.viewers.has(user.id)) leaveTable(user.id, wt); // viewers simply drop off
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
module.exports.MODE_RULES = MODE_RULES;
