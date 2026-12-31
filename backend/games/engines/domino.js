/**
 * Domino engine — double-six "Draw" game, played in rounds to a target score.
 * 2–4 players, 7 tiles each. If you cannot play you draw from the boneyard;
 * when the boneyard is empty you pass. Round winner scores the pips left in
 * every other hand. A blocked round goes to the lowest hand.
 *
 * Modes:
 *   normal — 2–4 players, first to 61.
 *   fasuly — 4 players in two teams (seats 0&2 vs 1&3, partners sit opposite).
 *            A round is won by a team; it scores the pips left in the opposing
 *            team's hands. Blocked round → team with the lowest combined pips.
 *   fifty  — same as normal, first to 50.
 */

const MODES = {
    normal: { target: null, teams: false, seatOptions: [2, 3, 4], defaultSeats: 4 }, //ghazi added
    fasuly: { target: null, teams: true, seatOptions: [4], defaultSeats: 4 }, //ghazi added
    fifty: { target: 50, teams: false, seatOptions: [2, 3, 4], defaultSeats: 2 },
};
const teamOf = (s) => s % 2;

function fullSet() {
    const tiles = [];
    for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) tiles.push({ id: a * 7 + b, a, b });
    return tiles;
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

const pips = (hand) => hand.reduce((s, t) => s + t.a + t.b, 0);

function deal(st, starter) {
    const tiles = shuffle(fullSet());
    st.hands = st.hands.map(() => tiles.splice(0, 7));
    st.boneyard = tiles;
    st.chain = [];
    st.ends = null;
    st.passes = 0;
    st.lastPlay = null;
    st.firstId = null;
    if (starter === undefined || starter === null) {
        // holder of the highest double starts the first round
        let best = -1;
        starter = 0;
        st.hands.forEach((h, s) => h.forEach((t) => {
            if (t.a === t.b && t.a > best) { best = t.a; starter = s; }
        }));
    }
    st.turnSeat = starter;
}

function playable(st, seat) {
    const hand = st.hands[seat];
    const out = [];
    if (!st.ends) {
        hand.forEach((t) => out.push({ key: `p${t.id}R`, tile: t.id, side: "R" }));
        return out;
    }
    const [L, R] = st.ends;
    hand.forEach((t) => {
        const fitsL = t.a === L || t.b === L;
        const fitsR = t.a === R || t.b === R;
        if (fitsL) out.push({ key: `p${t.id}L`, tile: t.id, side: "L" });
        if (fitsR && !(fitsL && L === R)) out.push({ key: `p${t.id}R`, tile: t.id, side: "R" });
    });
    return out;
}

function endRound(st, winner, reason, events) {
    const n = st.hands.length;
    let points = 0;
    if (st.teams) {
        for (let s = 0; s < n; s++) if (teamOf(s) !== teamOf(winner)) points += pips(st.hands[s]);
        st.teamScores[teamOf(winner)] += points;
        for (let s = 0; s < n; s++) st.scores[s] = st.teamScores[teamOf(s)];
    } else {
        for (let s = 0; s < n; s++) if (s !== winner) points += pips(st.hands[s]);
        st.scores[winner] += points;
    }
    st.roundResult = {
        round: st.round,
        winner,
        points,
        reason,
        hands: st.hands.map((h) => h.slice()),
    };
    events.push({ type: "round", seat: winner, points, reason });
    if (st.target != null && st.scores[winner] >= st.target) { //ghazi added
        const winners = st.teams ? [0, 1, 2, 3].filter((s) => teamOf(s) === teamOf(winner)) : [winner];
        st.result = { winners, reason: st.teams ? `Team reached ${st.target} points` : `Reached ${st.target} points` };
        return;
    }
    st.round += 1;
    deal(st, winner);
}

function finishNow(st) { //ghazi added
    if (st.result) return st; //ghazi added
    if (st.teams) { //ghazi added
        const [a, b] = st.teamScores || [0, 0]; //ghazi added
        if (a === b) return { ...st, result: { winners: [0, 1, 2, 3], draw: true, reason: `Draw (${a} - ${b})` } }; //ghazi added
        const winTeam = a > b ? 0 : 1; //ghazi added
        const winners = [0, 1, 2, 3].filter((s) => teamOf(s) === winTeam); //ghazi added
        return { ...st, result: { winners, reason: `${winTeam === 0 ? "Team A" : "Team B"} wins (${Math.max(a, b)} pts)` } }; //ghazi added
    } //ghazi added
    const maxScore = Math.max(...st.scores); //ghazi added
    const winners = st.scores.map((sc, s) => (sc === maxScore ? s : -1)).filter((s) => s >= 0); //ghazi added
    const draw = winners.length > 1; //ghazi added
    return { ...st, result: { winners, draw, reason: draw ? `Draw (${maxScore} pts)` : `Highest score (${maxScore} pts)` } }; //ghazi added
} //ghazi added

module.exports = {
    id: "domino",
    name: "Domino",
    seatOptions: [2, 3, 4],
    defaultSeats: 4, //ghazi added
    turnMs: 20000,
    modes: MODES,
    finishNow, //ghazi added

    create(seatCount, opts = {}) {
        const mode = MODES[opts.mode] ? opts.mode : "normal";
        const cfg = MODES[mode];
        if (cfg.teams) seatCount = 4;
        const st = {
            mode,
            teams: cfg.teams,
            teamScores: cfg.teams ? [0, 0] : undefined,
            firstId: null,
            hands: new Array(seatCount).fill(null).map(() => []),
            boneyard: [],
            chain: [],
            ends: null,
            turnSeat: 0,
            passes: 0,
            scores: new Array(seatCount).fill(0),
            target: cfg.target,
            round: 1,
            roundResult: null,
            lastPlay: null,
            result: null,
        };
        deal(st, null);
        return st;
    },

    currentSeat(st) {
        return st.turnSeat;
    },

    legalMoves(st, seat) {
        if (st.result || seat !== st.turnSeat) return [];
        const p = playable(st, seat);
        if (p.length) return p;
        return st.boneyard.length ? [{ key: "draw" }] : [{ key: "pass" }];
    },

    applyMove(st0, seat, move) {
        const legal = this.legalMoves(st0, seat);
        const m = legal.find((x) => x.key === move.key);
        if (!m) throw new Error("Illegal move");
        const st = JSON.parse(JSON.stringify(st0));
        const n = st.hands.length;
        const events = [];

        if (m.key === "draw") {
            const tile = st.boneyard.pop();
            st.hands[seat].push(tile);
            events.push({ type: "draw", seat });
            return { state: st, events };
        }
        if (m.key === "pass") {
            st.passes += 1;
            events.push({ type: "pass", seat });
            if (st.passes >= n) {
                // blocked: lowest pip count wins the round
                let winner = 0;
                if (st.teams) {
                    const teamPips = [0, 1].map((t) => st.hands.reduce((a, h, s) => a + (teamOf(s) === t ? pips(h) : 0), 0));
                    const t = teamPips[0] <= teamPips[1] ? 0 : 1;
                    // within the winning team, the player with the lighter hand takes the next lead
                    const mates = [0, 1, 2, 3].filter((s) => teamOf(s) === t);
                    winner = pips(st.hands[mates[0]]) <= pips(st.hands[mates[1]]) ? mates[0] : mates[1];
                } else {
                    for (let s = 1; s < n; s++) if (pips(st.hands[s]) < pips(st.hands[winner])) winner = s;
                }
                endRound(st, winner, "Blocked", events);
            } else {
                st.turnSeat = (seat + 1) % n;
            }
            return { state: st, events };
        }

        st.roundResult = null;
        const hand = st.hands[seat];
        const ti = hand.findIndex((t) => t.id === m.tile);
        const tile = hand.splice(ti, 1)[0];
        let placed;
        if (!st.ends) {
            placed = { id: tile.id, l: tile.a, r: tile.b };
            st.chain.push(placed);
            st.firstId = tile.id;
            st.ends = [tile.a, tile.b];
        } else if (m.side === "L") {
            const L = st.ends[0];
            placed = tile.b === L ? { id: tile.id, l: tile.a, r: tile.b } : { id: tile.id, l: tile.b, r: tile.a };
            st.chain.unshift(placed);
            st.ends[0] = placed.l;
        } else {
            const R = st.ends[1];
            placed = tile.a === R ? { id: tile.id, l: tile.a, r: tile.b } : { id: tile.id, l: tile.b, r: tile.a };
            st.chain.push(placed);
            st.ends[1] = placed.r;
        }
        st.passes = 0;
        st.lastPlay = { seat, id: tile.id, side: m.side };
        events.push({ type: "play", seat, tile: tile.id });

        if (hand.length === 0) {
            endRound(st, seat, "Domino!", events);
        } else {
            st.turnSeat = (seat + 1) % n;
        }
        return { state: st, events };
    },

    forfeit(st, seat, reason) {
        if (st.teams) {
            const winners = [0, 1, 2, 3].filter((s) => teamOf(s) !== teamOf(seat));
            return { ...st, result: { winners, reason } };
        }
        const others = st.scores.map((_, s) => s).filter((s) => s !== seat);
        others.sort((a, b) => st.scores[b] - st.scores[a]);
        return { ...st, result: { winners: [others[0]], reason } };
    },

    botMove(st, seat) {
        const legal = this.legalMoves(st, seat);
        if (!legal.length) return null;
        if (legal[0].key === "draw" || legal[0].key === "pass") return legal[0];
        const byId = Object.fromEntries(st.hands[seat].map((t) => [t.id, t]));
        let best = legal[0], bestScore = -Infinity;
        for (const m of legal) {
            const t = byId[m.tile];
            const score = t.a + t.b + (t.a === t.b ? 4 : 0) + Math.random();
            if (score > bestScore) { bestScore = score; best = m; }
        }
        return best;
    },

    /** Hide other players' hands and the boneyard. */
    view(st, seat) {
        return {
            ...st,
            hands: undefined,
            myHand: seat >= 0 ? st.hands[seat] : [],
            handCounts: st.hands.map((h) => h.length),
            boneyard: undefined,
            boneyardCount: st.boneyard.length,
        };
    },
};
