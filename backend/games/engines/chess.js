/**
 * Chess engine — server authoritative.
 * Seat 0 = white, seat 1 = black. Board index = row * 8 + col, row 0 = rank 8.
 */

const FILES = "abcdefgh";
const VALUES = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

const sqName = (i) => FILES[i % 8] + (8 - Math.floor(i / 8));
const rc = (i) => [Math.floor(i / 8), i % 8];
const idx = (r, c) => r * 8 + c;
const onBoard = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const other = (color) => (color === "w" ? "b" : "w");

function initialBoard() {
    const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
    const b = new Array(64).fill(null);
    for (let c = 0; c < 8; c++) {
        b[idx(0, c)] = "b" + back[c];
        b[idx(1, c)] = "bP";
        b[idx(6, c)] = "wP";
        b[idx(7, c)] = "w" + back[c];
    }
    return b;
}

function isAttacked(board, sq, by) {
    const [r, c] = rc(sq);
    // pawns
    const dir = by === "w" ? 1 : -1; // white pawns attack upward (row-1), so attacker sits at row+1
    for (const dc of [-1, 1]) {
        const rr = r + dir, cc = c + dc;
        if (onBoard(rr, cc) && board[idx(rr, cc)] === by + "P") return true;
    }
    for (const [dr, dc] of KNIGHT) {
        const rr = r + dr, cc = c + dc;
        if (onBoard(rr, cc) && board[idx(rr, cc)] === by + "N") return true;
    }
    for (const [dr, dc] of KING) {
        const rr = r + dr, cc = c + dc;
        if (onBoard(rr, cc) && board[idx(rr, cc)] === by + "K") return true;
    }
    const slide = (dirs, kinds) => {
        for (const [dr, dc] of dirs) {
            let rr = r + dr, cc = c + dc;
            while (onBoard(rr, cc)) {
                const p = board[idx(rr, cc)];
                if (p) {
                    if (p[0] === by && kinds.includes(p[1])) return true;
                    break;
                }
                rr += dr; cc += dc;
            }
        }
        return false;
    };
    return slide(ROOK_DIRS, "RQ") || slide(BISHOP_DIRS, "BQ");
}

function kingSquare(board, color) {
    return board.indexOf(color + "K");
}

function inCheck(board, color) {
    const k = kingSquare(board, color);
    return k >= 0 && isAttacked(board, k, other(color));
}

function pseudoMoves(st, color) {
    const { board } = st;
    const moves = [];
    const push = (from, to, extra = {}) => moves.push({ from, to, ...extra });

    for (let i = 0; i < 64; i++) {
        const p = board[i];
        if (!p || p[0] !== color) continue;
        const kind = p[1];
        const [r, c] = rc(i);

        if (kind === "P") {
            const dir = color === "w" ? -1 : 1;
            const startRow = color === "w" ? 6 : 1;
            const lastRow = color === "w" ? 0 : 7;
            const r1 = r + dir;
            const addPawn = (to, extra = {}) => {
                if (Math.floor(to / 8) === lastRow) {
                    for (const promo of ["q", "r", "b", "n"]) push(i, to, { ...extra, promo });
                } else push(i, to, extra);
            };
            if (onBoard(r1, c) && !board[idx(r1, c)]) {
                addPawn(idx(r1, c));
                const r2 = r + 2 * dir;
                if (r === startRow && !board[idx(r2, c)]) push(i, idx(r2, c), { flag: "double" });
            }
            for (const dc of [-1, 1]) {
                const cc = c + dc;
                if (!onBoard(r1, cc)) continue;
                const t = idx(r1, cc);
                if (board[t] && board[t][0] !== color) addPawn(t);
                else if (st.ep === t) push(i, t, { flag: "ep" });
            }
        } else if (kind === "N" || kind === "K") {
            for (const [dr, dc] of kind === "N" ? KNIGHT : KING) {
                const rr = r + dr, cc = c + dc;
                if (!onBoard(rr, cc)) continue;
                const t = idx(rr, cc);
                if (!board[t] || board[t][0] !== color) push(i, t);
            }
            if (kind === "K") {
                const row = color === "w" ? 7 : 0;
                if (i === idx(row, 4) && !isAttacked(board, i, other(color))) {
                    if (st.castling[color + "K"] && !board[idx(row, 5)] && !board[idx(row, 6)] &&
                        board[idx(row, 7)] === color + "R" &&
                        !isAttacked(board, idx(row, 5), other(color)) && !isAttacked(board, idx(row, 6), other(color))) {
                        push(i, idx(row, 6), { flag: "castleK" });
                    }
                    if (st.castling[color + "Q"] && !board[idx(row, 3)] && !board[idx(row, 2)] && !board[idx(row, 1)] &&
                        board[idx(row, 0)] === color + "R" &&
                        !isAttacked(board, idx(row, 3), other(color)) && !isAttacked(board, idx(row, 2), other(color))) {
                        push(i, idx(row, 2), { flag: "castleQ" });
                    }
                }
            }
        } else {
            const dirs = kind === "R" ? ROOK_DIRS : kind === "B" ? BISHOP_DIRS : ROOK_DIRS.concat(BISHOP_DIRS);
            for (const [dr, dc] of dirs) {
                let rr = r + dr, cc = c + dc;
                while (onBoard(rr, cc)) {
                    const t = idx(rr, cc);
                    if (board[t]) {
                        if (board[t][0] !== color) push(i, t);
                        break;
                    }
                    push(i, t);
                    rr += dr; cc += dc;
                }
            }
        }
    }
    return moves;
}

/** Apply a move to a board copy only (used for legality checks). */
function boardAfter(board, m) {
    const b = board.slice();
    const piece = b[m.from];
    const color = piece[0];
    b[m.to] = m.promo ? color + m.promo.toUpperCase() : piece;
    b[m.from] = null;
    if (m.flag === "ep") {
        const capRow = Math.floor(m.from / 8);
        b[capRow * 8 + (m.to % 8)] = null;
    }
    if (m.flag === "castleK") {
        const row = Math.floor(m.from / 8);
        b[idx(row, 5)] = b[idx(row, 7)];
        b[idx(row, 7)] = null;
    }
    if (m.flag === "castleQ") {
        const row = Math.floor(m.from / 8);
        b[idx(row, 3)] = b[idx(row, 0)];
        b[idx(row, 0)] = null;
    }
    return b;
}

function legalFor(st, color) {
    return pseudoMoves(st, color).filter((m) => !inCheck(boardAfter(st.board, m), color));
}

const keyOf = (m) => sqName(m.from) + sqName(m.to) + (m.promo || "");

function positionKey(st) {
    return st.board.map((p) => p || ".").join("") + st.turn + JSON.stringify(st.castling) + st.ep;
}

function insufficient(board) {
    const pieces = board.filter(Boolean).filter((p) => p[1] !== "K");
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0][1] === "N" || pieces[0][1] === "B")) return true;
    return false;
}

function notation(st, m, capture, check, mate) {
    const piece = st.board[m.from][1];
    if (m.flag === "castleK") return "O-O" + (mate ? "#" : check ? "+" : "");
    if (m.flag === "castleQ") return "O-O-O" + (mate ? "#" : check ? "+" : "");
    let s = piece === "P" ? (capture ? FILES[m.from % 8] : "") : piece;
    if (capture) s += "x";
    s += sqName(m.to);
    if (m.promo) s += "=" + m.promo.toUpperCase();
    return s + (mate ? "#" : check ? "+" : "");
}

module.exports = {
    id: "chess",
    name: "Chess",
    seatOptions: [2],
    defaultSeats: 2,
    turnMs: 45000,
    clockMs: 10 * 60 * 1000, // 10-minute bank per player
    timeoutLoses: true,

    create(seatCount) {
        return {
            board: initialBoard(),
            turn: "w",
            castling: { wK: true, wQ: true, bK: true, bQ: true },
            ep: null,
            half: 0,
            full: 1,
            history: [],
            lastMove: null,
            captured: { w: [], b: [] },
            check: false,
            positions: {},
            result: null,
            seats: seatCount,
        };
    },

    currentSeat(st) {
        return st.turn === "w" ? 0 : 1;
    },

    legalMoves(st, seat) {
        if (st.result || seat !== this.currentSeat(st)) return [];
        return legalFor(st, st.turn).map((m) => ({
            key: keyOf(m),
            from: sqName(m.from),
            to: sqName(m.to),
            promo: m.promo || null,
        }));
    },

    applyMove(st, seat, move) {
        const color = st.turn;
        const legal = legalFor(st, color);
        const m = legal.find((x) => keyOf(x) === move.key);
        if (!m) throw new Error("Illegal move");

        const piece = st.board[m.from];
        let captured = st.board[m.to];
        if (m.flag === "ep") captured = other(color) + "P";
        const newBoard = boardAfter(st.board, m);

        const castling = { ...st.castling };
        if (piece[1] === "K") { castling[color + "K"] = false; castling[color + "Q"] = false; }
        const touch = (sq) => {
            if (sq === 63) castling.wK = false;
            if (sq === 56) castling.wQ = false;
            if (sq === 7) castling.bK = false;
            if (sq === 0) castling.bQ = false;
        };
        touch(m.from); touch(m.to);

        const next = {
            ...st,
            board: newBoard,
            turn: other(color),
            castling,
            ep: m.flag === "double" ? (m.from + m.to) / 2 : null,
            half: piece[1] === "P" || captured ? 0 : st.half + 1,
            full: color === "b" ? st.full + 1 : st.full,
            lastMove: { from: sqName(m.from), to: sqName(m.to) },
            captured: captured
                ? { ...st.captured, [color]: st.captured[color].concat(captured) }
                : st.captured,
            positions: { ...st.positions },
        };
        const pk = positionKey(next);
        next.positions[pk] = (next.positions[pk] || 0) + 1;

        const oppLegal = legalFor(next, next.turn);
        const check = inCheck(newBoard, next.turn);
        next.check = check;
        const mate = check && oppLegal.length === 0;
        next.history = st.history.concat(notation(st, m, !!captured, check, mate));

        if (oppLegal.length === 0) {
            next.result = check
                ? { winners: [seat], reason: "Checkmate" }
                : { winners: [], draw: true, reason: "Stalemate" };
        } else if (insufficient(newBoard)) {
            next.result = { winners: [], draw: true, reason: "Insufficient material" };
        } else if (next.half >= 100) {
            next.result = { winners: [], draw: true, reason: "50-move rule" };
        } else if (next.positions[pk] >= 3) {
            next.result = { winners: [], draw: true, reason: "Threefold repetition" };
        }

        const events = [{ type: captured ? "capture" : "move", seat }];
        if (check) events.push({ type: "check", seat });
        return { state: next, events };
    },

    forfeit(st, seat, reason) {
        return { ...st, result: { winners: [1 - seat], reason } };
    },

    botMove(st, seat) {
        const color = st.turn;
        const legal = legalFor(st, color);
        if (!legal.length) return null;
        const material = (b, col) =>
            b.reduce((s, p) => (p ? s + (p[0] === col ? 1 : -1) * VALUES[p[1]] : s), 0);
        let best = null, bestScore = -Infinity;
        for (const m of legal) {
            const b = boardAfter(st.board, m);
            let score = material(b, color) + Math.random() * 0.3;
            const nextSt = { ...st, board: b, turn: other(color), ep: m.flag === "double" ? (m.from + m.to) / 2 : null };
            const replies = legalFor(nextSt, other(color));
            if (replies.length === 0) {
                score += inCheck(b, other(color)) ? 1000 : -50;
            } else {
                let worst = 0;
                for (const r of replies) {
                    const t = b[r.to];
                    if (t && t[0] === color) worst = Math.max(worst, VALUES[t[1]]);
                }
                score -= worst;
                if (inCheck(b, other(color))) score += 0.2;
            }
            const [row, col] = rc(m.to);
            score += (3.5 - Math.abs(3.5 - col)) * 0.05 + (3.5 - Math.abs(3.5 - row)) * 0.05;
            if (score > bestScore) { bestScore = score; best = m; }
        }
        return { key: keyOf(best) };
    },

    view(st) {
        const { positions, ...rest } = st;
        return rest;
    },
};
