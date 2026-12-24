/**
 * Jakaro (Jackaroo) engine — 4 players, partners sit opposite (0&2 vs 1&3).
 *
 * Board: 76-cell loop, 19 cells per player; seat s starts at cell s*19.
 * Marble progress p: -1 = base, 0..75 = loop (relative to owner's start), 76..79 = home lane.
 *
 * Cards (52-card deck, dealt 5/4/4 per cycle):
 *   A  : bring a marble out, or move 1 or 11      K : bring out, or move 13
 *   Q  : move 12      J : swap one of your marbles with any other marble on the loop
 *   4  : move 4 backwards      5 : move ANY marble on the loop 5 forward
 *   7  : move 7, or split it between two of your marbles
 *   2,3,6,8,9,10 : move that many forward
 * Landing on a marble sends it back to its base. A marble on its own start
 * cell is protected: it cannot be passed, landed on or swapped.
 * If no card can be played you must burn one. When all your marbles are home
 * you play your partner's marbles. First team with all 8 marbles home wins.
 *
 * Modes:
 *   normal — the rules above, 25 s turns.
 *   crazy  — the deck gets 2 Jokers ({ rank: "JK", suit: "X" }). A Joker can be
 *            played as ANY card (out, move, back 4, push 5, split 7, swap…), and
 *            turns are faster (15 s).
 */

const LOOP = 76;
const SEG = 19;
const HOME0 = 76;
const LAST = 79;
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["S", "H", "D", "C"];
const DEAL_CYCLE = [5, 4, 4];

const absCell = (seat, p) => (seat * SEG + p) % LOOP;
const partner = (s) => (s + 2) % 4;

const MODES = {
    normal: { jokers: 0, turnMs: 25000 },
    crazy: { jokers: 2, turnMs: 15000 },
};

function newDeck(jokers = 0) {
    const d = [];
    let id = 0;
    for (const s of SUITS) for (const r of RANKS) d.push({ id: id++, rank: r, suit: s });
    for (let j = 0; j < jokers; j++) d.push({ id: id++, rank: "JK", suit: "X" });
    for (let i = d.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
}

function deal(st) {
    if (st.dealIndex % DEAL_CYCLE.length === 0) st.deck = newDeck((MODES[st.mode] || MODES.normal).jokers);
    const n = DEAL_CYCLE[st.dealIndex % DEAL_CYCLE.length];
    st.hands = [0, 1, 2, 3].map(() => st.deck.splice(0, n));
    st.dealIndex += 1;
    st.dealer = (st.dealer + 1) % 4;
    st.turnSeat = (st.dealer + 1) % 4;
}

/** Whose marbles a seat moves (its own, or its partner's once it is finished). */
function controlled(st, seat) {
    const done = st.marbles[seat].every((p) => p >= HOME0);
    return done ? partner(seat) : seat;
}

/** Marble occupying an absolute loop cell, if any. */
function occupant(marbles, cell) {
    for (let s = 0; s < 4; s++) {
        for (let i = 0; i < 4; i++) {
            const p = marbles[s][i];
            if (p >= 0 && p < LOOP && absCell(s, p) === cell) return { seat: s, i, p };
        }
    }
    return null;
}

const isProtected = (o) => o && o.p === 0;

/**
 * Try to move marble (owner, i) by k steps (negative = backwards).
 * Returns { marbles, captured: [...] } or null when illegal.
 */
function tryMove(marbles0, owner, i, k) {
    const p = marbles0[owner][i];
    if (p < 0 || k === 0) return null;
    const marbles = marbles0.map((a) => a.slice());

    if (k < 0) {
        if (p >= HOME0) return null; // no reversing out of the home lane
        let q = p;
        for (let step = 1; step <= -k; step++) {
            q = (q - 1 + LOOP) % LOOP;
            const o = occupant(marbles0, absCell(owner, q));
            if (o && isProtected(o)) return null;
        }
        return land(marbles, owner, i, q);
    }

    const dest = p + k;
    if (dest > LAST) return null;
    for (let q = p + 1; q <= dest; q++) {
        if (q < LOOP) {
            const o = occupant(marbles0, absCell(owner, q));
            if (o && isProtected(o) && !(o.seat === owner && o.i === i)) return null;
        } else {
            // home lane: cannot pass or land on own marbles
            if (marbles0[owner].some((x, xi) => xi !== i && x === q)) return null;
        }
    }
    if (dest >= HOME0) {
        marbles[owner][i] = dest;
        return { marbles, captured: [] };
    }
    return land(marbles, owner, i, dest);
}

function land(marbles, owner, i, q) {
    const cell = absCell(owner, q);
    const o = occupant(marbles, cell);
    const captured = [];
    if (o && !(o.seat === owner && o.i === i)) {
        if (o.seat === owner) return null; // can't land on your own marble
        if (isProtected(o)) return null;
        marbles[o.seat][o.i] = -1;
        captured.push({ seat: o.seat, i: o.i });
    }
    marbles[owner][i] = q;
    return { marbles, captured };
}

function tryOut(marbles0, owner, i) {
    if (marbles0[owner][i] !== -1) return null;
    const cell = absCell(owner, 0);
    const o = occupant(marbles0, cell);
    if (o && o.seat === owner) return null;
    const marbles = marbles0.map((a) => a.slice());
    const captured = [];
    if (o) {
        marbles[o.seat][o.i] = -1;
        captured.push({ seat: o.seat, i: o.i });
    }
    marbles[owner][i] = 0;
    return { marbles, captured };
}

const rankSteps = { "2": 2, "3": 3, "6": 6, "8": 8, "9": 9, "10": 10, Q: 12 };

/** Enumerate every legal action for one card. Each action carries the resulting marbles. */
function actionsForCard(st, seat, card) {
    const owner = controlled(st, seat);
    const mine = st.marbles[owner];
    const acts = [];
    const add = (kind, label, res, marbles, extra = {}) => {
        if (!res) return;
        acts.push({
            key: `${card.id}:${kind}:${marbles.map((m) => `${m.seat}.${m.i}`).join(",")}:${extra.steps || ""}`,
            card: card.id,
            kind,
            label,
            marbles,
            ...extra,
            _result: res,
        });
    };
    const forward = (k) => mine.forEach((p, i) => {
        if (p >= 0) add("move", `Move ${k}`, tryMove(st.marbles, owner, i, k), [{ seat: owner, i }], { steps: k });
    });
    const out = () => {
        const i = mine.indexOf(-1);
        if (i >= 0) add("out", "Bring out", tryOut(st.marbles, owner, i), [{ seat: owner, i }]);
    };

    if (card.rank === "JK") {
        // Joker: every action any real rank could make, labelled and de-duplicated
        const seen = new Set();
        for (const r of RANKS) {
            for (const a of actionsForCard(st, seat, { ...card, rank: r })) {
                if (seen.has(a.key)) continue;
                seen.add(a.key);
                acts.push({ ...a, label: `Joker → ${a.label}`, as: r });
            }
        }
        return acts;
    }

    switch (card.rank) {
        case "A": out(); forward(1); forward(11); break;
        case "K": out(); forward(13); break;
        case "4":
            mine.forEach((p, i) => {
                if (p >= 0) add("back", "Back 4", tryMove(st.marbles, owner, i, -4), [{ seat: owner, i }], { steps: -4 });
            });
            break;
        case "5":
            for (let s = 0; s < 4; s++) {
                st.marbles[s].forEach((p, i) => {
                    if (p < 0) return;
                    if (s !== owner && p >= HOME0) return; // can't touch others' home lanes
                    add("move", s === owner ? "Move 5" : "Push 5", tryMove(st.marbles, s, i, 5), [{ seat: s, i }], { steps: 5 });
                });
            }
            break;
        case "J":
            mine.forEach((p, i) => {
                if (p < 0 || p >= HOME0 || p === 0) return;
                for (let s = 0; s < 4; s++) {
                    if (s === owner) continue;
                    st.marbles[s].forEach((q, j) => {
                        if (q <= 0 || q >= HOME0) return;
                        const marbles = st.marbles.map((a) => a.slice());
                        // swap positions on the board (convert absolute cells)
                        const cellMine = absCell(owner, p);
                        const cellTheirs = absCell(s, q);
                        marbles[owner][i] = (cellTheirs - owner * SEG + LOOP) % LOOP;
                        marbles[s][j] = (cellMine - s * SEG + LOOP) % LOOP;
                        add("swap", "Swap", { marbles, captured: [] }, [{ seat: owner, i }, { seat: s, i: j }]);
                    });
                }
            });
            break;
        case "7": {
            forward(7);
            const active = mine.map((p, i) => (p >= 0 ? i : -1)).filter((i) => i >= 0);
            for (const i of active) {
                for (const j of active) {
                    if (i === j) continue;
                    for (let a = 1; a <= 6; a++) {
                        const r1 = tryMove(st.marbles, owner, i, a);
                        if (!r1) continue;
                        if (r1.marbles[owner][j] < 0) continue; // second marble was captured
                        const r2 = tryMove(r1.marbles, owner, j, 7 - a);
                        if (!r2) continue;
                        add("split", `Split ${a}+${7 - a}`, { marbles: r2.marbles, captured: r1.captured.concat(r2.captured) },
                            [{ seat: owner, i }, { seat: owner, i: j }], { steps: a, steps2: 7 - a });
                    }
                }
            }
            break;
        }
        default:
            forward(rankSteps[card.rank]);
    }
    return acts;
}

function allActions(st, seat) {
    const hand = st.hands[seat] || [];
    let acts = [];
    for (const card of hand) acts = acts.concat(actionsForCard(st, seat, card));
    if (!acts.length) {
        acts = hand.map((card) => ({ key: `${card.id}:burn`, card: card.id, kind: "burn", label: "Burn card", marbles: [] }));
    }
    return acts;
}

const teamDone = (st, s) => [s, partner(s)].every((x) => st.marbles[x].every((p) => p >= HOME0));

module.exports = {
    id: "jakaro",
    name: "Jakaro",
    seatOptions: [4],
    defaultSeats: 4,
    turnMs: 25000,
    modes: MODES,
    turnMsFor(st) {
        return (MODES[st.mode] || MODES.normal).turnMs;
    },

    create(_seats, opts = {}) {
        const st = {
            mode: MODES[opts.mode] ? opts.mode : "normal",
            marbles: [0, 1, 2, 3].map(() => [-1, -1, -1, -1]),
            hands: [[], [], [], []],
            deck: [],
            dealIndex: 0,
            dealer: 3,
            turnSeat: 0,
            lastCard: null,
            lastAction: null,
            result: null,
        };
        deal(st);
        return st;
    },

    currentSeat(st) {
        return st.turnSeat;
    },

    legalMoves(st, seat) {
        if (st.result || seat !== st.turnSeat) return [];
        return allActions(st, seat).map(({ _result, ...rest }) => rest);
    },

    applyMove(st0, seat, move) {
        if (st0.result || seat !== st0.turnSeat) throw new Error("Not your turn");
        const act = allActions(st0, seat).find((a) => a.key === move.key);
        if (!act) throw new Error("Illegal move");
        const st = JSON.parse(JSON.stringify(st0));
        const events = [];
        const ci = st.hands[seat].findIndex((c) => c.id === act.card);
        const card = st.hands[seat].splice(ci, 1)[0];
        st.lastCard = { ...card, seat };
        st.lastAction = { seat, kind: act.kind, label: act.label, marbles: act.marbles, card };

        if (act.kind !== "burn") {
            st.marbles = act._result.marbles;
            act._result.captured.forEach((c) => events.push({ type: "capture", seat, victim: c.seat, marble: c.i }));
        }
        events.push({ type: act.kind, seat, card });

        if (teamDone(st, seat)) {
            st.result = { winners: [seat, partner(seat)].sort(), reason: "All 8 marbles home" };
            return { state: st, events };
        }
        for (let s = 0; s < 4; s++) {
            if (teamDone(st, s)) {
                st.result = { winners: [s, partner(s)].sort(), reason: "All 8 marbles home" };
                return { state: st, events };
            }
        }

        if (st.hands.every((h) => h.length === 0)) {
            deal(st);
            events.push({ type: "deal", seat: st.dealer });
        } else {
            let next = (seat + 1) % 4;
            while (st.hands[next].length === 0) next = (next + 1) % 4;
            st.turnSeat = next;
        }
        return { state: st, events };
    },

    forfeit(st, seat, reason) {
        const winners = [(seat + 1) % 4, (seat + 3) % 4].sort();
        return { ...st, result: { winners, reason } };
    },

    botMove(st, seat) {
        const acts = allActions(st, seat);
        if (!acts.length) return null;
        const team = [seat, partner(seat)];
        const progress = (marbles, s) => marbles[s].reduce((a, p) => a + (p < 0 ? -15 : p >= HOME0 ? 100 + p : p), 0);
        let best = acts[0], bestScore = -Infinity;
        for (const a of acts) {
            let score;
            if (a.kind === "burn") {
                const c = st.hands[seat].find((x) => x.id === a.card);
                score = c.rank === "JK" ? -99 : -RANKS.indexOf(c.rank);
            } else {
                const m = a._result.marbles;
                score = 0;
                for (let s = 0; s < 4; s++) score += (team.includes(s) ? 1 : -0.8) * progress(m, s);
                // keep powerful cards when the move is weak
                const c = st.hands[seat].find((x) => x.id === a.card);
                if (["A", "K", "J", "7", "4"].includes(c.rank)) score -= 3;
                if (c.rank === "JK") score -= 6;
            }
            score += Math.random() * 2;
            if (score > bestScore) { bestScore = score; best = a; }
        }
        return { key: best.key };
    },

    view(st, seat) {
        return {
            mode: st.mode || "normal",
            marbles: st.marbles,
            myHand: seat >= 0 ? st.hands[seat] : [],
            handCounts: st.hands.map((h) => h.length),
            deckCount: st.deck.length,
            dealer: st.dealer,
            turnSeat: st.turnSeat,
            lastCard: st.lastCard,
            lastAction: st.lastAction,
            controls: seat >= 0 ? controlled(st, seat) : null,
            result: st.result,
        };
    },
};
