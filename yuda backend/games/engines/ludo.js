/**
 * Ludo engine — classic rules.
 * Colors: 0 red, 1 green, 2 yellow, 3 blue. 52-cell loop, color c starts at cell c*13.
 * Token progress p: -1 = yard, 0..50 = main track (relative), 51..55 = home column, 56 = home.
 * Roll a 6 to leave the yard. 6 / capture / reaching home = extra roll. Three 6s = turn lost.
 */

const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const HOME = 56;

const colorsFor = (n) => (n === 2 ? [0, 2] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3]);
const absCell = (color, p) => (color * 13 + p) % 52;

function canMove(p, d) {
    if (p === HOME) return false;
    if (p === -1) return d === 6;
    return p + d <= HOME;
}

function movable(st, seat, d) {
    return st.tokens[seat].map((p, i) => (canMove(p, d) ? i : -1)).filter((i) => i >= 0);
}

function nextSeat(st, seat) {
    return (seat + 1) % st.colors.length;
}

function passTurn(st) {
    st.turnSeat = nextSeat(st, st.turnSeat);
    st.phase = "roll";
    st.sixes = 0;
}

function doMoveToken(st, seat, ti, events) {
    const d = st.dice;
    const color = st.colors[seat];
    const from = st.tokens[seat][ti];
    const to = from === -1 ? 0 : from + d;
    st.tokens[seat][ti] = to;
    st.lastMove = { seat, token: ti, from, to };
    events.push({ type: from === -1 ? "enter" : "move", seat, token: ti, from, to });

    let bonus = d === 6;
    if (to <= 50) {
        const cell = absCell(color, to);
        if (!SAFE_CELLS.has(cell)) {
            st.tokens.forEach((arr, s) => {
                if (s === seat) return;
                arr.forEach((q, qi) => {
                    if (q >= 0 && q <= 50 && absCell(st.colors[s], q) === cell) {
                        arr[qi] = -1;
                        bonus = true;
                        events.push({ type: "capture", seat, victim: s, token: qi });
                    }
                });
            });
        }
    }
    if (to === HOME) {
        bonus = true;
        events.push({ type: "home", seat, token: ti });
        if (st.tokens[seat].every((q) => q === HOME)) {
            st.result = { winners: [seat], reason: "All tokens home" };
            return;
        }
    }
    st.dice = d;
    if (bonus) {
        st.phase = "roll";
    } else {
        passTurn(st);
    }
}

module.exports = {
    id: "ludo",
    name: "Ludo",
    seatOptions: [2, 4],
    defaultSeats: 4,
    turnMs: 15000,

    create(seatCount) {
        const colors = colorsFor(seatCount);
        return {
            colors,
            tokens: colors.map(() => [-1, -1, -1, -1]),
            turnSeat: 0,
            phase: "roll",
            dice: null,
            rollId: 0,
            sixes: 0,
            lastMove: null,
            result: null,
        };
    },

    currentSeat(st) {
        return st.turnSeat;
    },

    legalMoves(st, seat) {
        if (st.result || seat !== st.turnSeat) return [];
        if (st.phase === "roll") return [{ key: "roll" }];
        return movable(st, seat, st.dice).map((i) => ({ key: "t" + i, token: i }));
    },

    applyMove(st0, seat, move) {
        const st = JSON.parse(JSON.stringify(st0));
        const events = [];
        if (move.key === "roll") {
            if (st.phase !== "roll") throw new Error("Not time to roll");
            const d = 1 + Math.floor(Math.random() * 6);
            st.dice = d;
            st.rollId += 1;
            events.push({ type: "roll", seat, value: d });
            if (d === 6) st.sixes += 1;
            if (st.sixes >= 3) {
                events.push({ type: "three-sixes", seat });
                passTurn(st);
                return { state: st, events };
            }
            const opts = movable(st, seat, d);
            if (opts.length === 0) {
                passTurn(st);
            } else if (opts.length === 1 || new Set(opts.map((i) => st.tokens[seat][i])).size === 1) {
                // only one meaningful choice: play it automatically
                doMoveToken(st, seat, opts[0], events);
            } else {
                st.phase = "move";
            }
            return { state: st, events };
        }
        const ti = Number(String(move.key).slice(1));
        if (st.phase !== "move" || !movable(st, seat, st.dice).includes(ti)) throw new Error("Illegal move");
        doMoveToken(st, seat, ti, events);
        return { state: st, events };
    },

    forfeit(st, seat, reason) {
        const others = st.colors.map((_, s) => s).filter((s) => s !== seat);
        // the opponent with the most progress wins
        const score = (s) => st.tokens[s].reduce((a, p) => a + (p + 1), 0);
        others.sort((a, b) => score(b) - score(a));
        return { ...st, result: { winners: [others[0]], reason } };
    },

    botMove(st, seat) {
        const legal = this.legalMoves(st, seat);
        if (!legal.length) return null;
        if (legal[0].key === "roll") return legal[0];
        const color = st.colors[seat];
        const d = st.dice;
        let best = legal[0], bestScore = -Infinity;
        for (const m of legal) {
            const from = st.tokens[seat][m.token];
            const to = from === -1 ? 0 : from + d;
            let score = to;
            if (from === -1) score += 30;
            if (to === HOME) score += 60;
            if (to <= 50) {
                const cell = absCell(color, to);
                if (SAFE_CELLS.has(cell)) score += 12;
                else {
                    st.tokens.forEach((arr, s) => {
                        if (s !== seat) arr.forEach((q) => {
                            if (q >= 0 && q <= 50 && absCell(st.colors[s], q) === cell) score += 80;
                        });
                    });
                }
            } else score += 10; // safe in home column
            score += Math.random() * 3;
            if (score > bestScore) { bestScore = score; best = m; }
        }
        return best;
    },

    view(st) {
        return st;
    },
};
