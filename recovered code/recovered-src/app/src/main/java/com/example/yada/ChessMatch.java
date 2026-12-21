package com.example.yada;

import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.text.HtmlCompat;
import androidx.core.view.accessibility.AccessibilityNodeInfoCompat;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import kotlin.Metadata;
import kotlin.Pair;
import kotlin.TuplesKt;
import kotlin.collections.ArraysKt;
import kotlin.collections.CollectionsKt;
import kotlin.collections.IntIterator;
import kotlin.jvm.functions.Function1;
import kotlin.jvm.internal.DefaultConstructorMarker;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: ChessMatch.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000N\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0005\n\u0002\u0010\u0015\n\u0002\b\u0003\n\u0002\u0010\b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0007\n\u0002\u0010%\n\u0002\u0010\u000e\n\u0002\b\u0004\n\u0002\u0010 \n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0002\b\r\b\u0000\u0018\u0000 22\u00020\u0001:\u00012B\u000f\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0004\b\u0004\u0010\u0005J\u0010\u0010 \u001a\u00020\u00032\b\b\u0002\u0010!\u001a\u00020\rJ\u0014\u0010\"\u001a\b\u0012\u0004\u0012\u00020\u00110#2\u0006\u0010$\u001a\u00020\rJ\u000e\u0010%\u001a\u00020&2\u0006\u0010'\u001a\u00020\u0011J\u0006\u0010(\u001a\u00020&J\u0016\u0010)\u001a\b\u0012\u0004\u0012\u00020\u00110#2\u0006\u0010$\u001a\u00020\rH\u0002J\u0010\u0010*\u001a\u00020\t2\u0006\u0010'\u001a\u00020\u0011H\u0002J \u0010+\u001a\u00020&2\u0006\u0010'\u001a\u00020\u00112\u0006\u0010,\u001a\u00020\r2\u0006\u0010-\u001a\u00020\rH\u0002J\u0010\u0010.\u001a\u00020&2\u0006\u0010/\u001a\u00020\rH\u0002J\b\u00100\u001a\u00020\u0003H\u0002J\b\u00101\u001a\u00020\u001eH\u0002R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\u0006\u0010\u0007R\u0011\u0010\b\u001a\u00020\t¢\u0006\b\n\u0000\u001a\u0004\b\n\u0010\u000bR\u001e\u0010\u000e\u001a\u00020\r2\u0006\u0010\f\u001a\u00020\r@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u000f\u0010\u0010R\"\u0010\u0012\u001a\u0004\u0018\u00010\u00112\b\u0010\f\u001a\u0004\u0018\u00010\u0011@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0013\u0010\u0014R\"\u0010\u0016\u001a\u0004\u0018\u00010\u00152\b\u0010\f\u001a\u0004\u0018\u00010\u0015@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0017\u0010\u0018R\u000e\u0010\u0019\u001a\u00020\rX\u0082\u000e¢\u0006\u0002\n\u0000R\u000e\u0010\u001a\u001a\u00020\rX\u0082\u000e¢\u0006\u0002\n\u0000R\u000e\u0010\u001b\u001a\u00020\rX\u0082\u000e¢\u0006\u0002\n\u0000R\u001a\u0010\u001c\u001a\u000e\u0012\u0004\u0012\u00020\u001e\u0012\u0004\u0012\u00020\r0\u001dX\u0082\u0004¢\u0006\u0002\n\u0000R\u0011\u0010\u001f\u001a\u00020\u00038F¢\u0006\u0006\u001a\u0004\b\u001f\u0010\u0007¨\u00063"}, d2 = {"Lcom/example/yada/ChessMatch;", "Ljava/io/Serializable;", "withFriend", "", "<init>", "(Z)V", "getWithFriend", "()Z", "board", "", "getBoard", "()[I", "value", "", "turn", "getTurn", "()I", "Lcom/example/yada/ChessMove;", "lastMove", "getLastMove", "()Lcom/example/yada/ChessMove;", "Lcom/example/yada/ChessOutcome;", "outcome", "getOutcome", "()Lcom/example/yada/ChessOutcome;", "castles", "enPassant", "quietMoves", "history", "", "", "isComputerTurn", "inCheck", "side", "legalMoves", "", TypedValues.TransitionType.S_FROM, "play", "", "move", "playComputer", "movesFrom", "boardAfter", "updateCastlingRights", AccessibilityNodeInfoCompat.MathInfoCompat.MATH_TAG_OVER, "captured", "clearRookRight", "square", "insufficientMaterial", "key", "Companion", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class ChessMatch implements Serializable {
    private ChessMove lastMove;
    private ChessOutcome outcome;
    private int quietMoves;
    private final boolean withFriend;

    /* JADX INFO: renamed from: Companion, reason: from kotlin metadata */
    public static final Companion INSTANCE = new Companion(null);
    private static final int[] values = {0, 10, 31, 33, 51, 92, 0};
    private static final List<Pair<Integer, Integer>> diagonal = CollectionsKt.listOf((Object[]) new Pair[]{TuplesKt.to(-1, -1), TuplesKt.to(-1, 1), TuplesKt.to(1, -1), TuplesKt.to(1, 1)});
    private static final List<Pair<Integer, Integer>> straight = CollectionsKt.listOf((Object[]) new Pair[]{TuplesKt.to(0, -1), TuplesKt.to(0, 1), TuplesKt.to(-1, 0), TuplesKt.to(1, 0)});
    private static final List<Pair<Integer, Integer>> jumps = CollectionsKt.listOf((Object[]) new Pair[]{TuplesKt.to(-2, -1), TuplesKt.to(-2, 1), TuplesKt.to(-1, -2), TuplesKt.to(-1, 2), TuplesKt.to(1, -2), TuplesKt.to(1, 2), TuplesKt.to(2, -1), TuplesKt.to(2, 1)});
    private final int[] board = new int[64];
    private int turn = 1;
    private int castles = 15;
    private int enPassant = -1;
    private final Map<String, Integer> history = new LinkedHashMap();

    public ChessMatch(boolean withFriend) {
        this.withFriend = withFriend;
        int[] order = {4, 2, 3, 5, 6, 3, 2, 4};
        int length = order.length;
        for (int i = 0; i < length; i++) {
            this.board[i] = -order[i];
            this.board[i + 8] = -1;
            this.board[i + 48] = 1;
            this.board[i + 56] = order[i];
        }
        this.history.put(key(), 1);
    }

    public final boolean getWithFriend() {
        return this.withFriend;
    }

    public final int[] getBoard() {
        return this.board;
    }

    public final int getTurn() {
        return this.turn;
    }

    public final ChessMove getLastMove() {
        return this.lastMove;
    }

    public final ChessOutcome getOutcome() {
        return this.outcome;
    }

    public final boolean isComputerTurn() {
        return !this.withFriend && this.turn == -1 && this.outcome == null;
    }

    public static /* synthetic */ boolean inCheck$default(ChessMatch chessMatch, int i, int i2, Object obj) {
        if ((i2 & 1) != 0) {
            i = chessMatch.turn;
        }
        return chessMatch.inCheck(i);
    }

    public final boolean inCheck(int side) {
        return INSTANCE.isAttacked(this.board, ArraysKt.indexOf(this.board, side * 6), -side);
    }

    public final List<ChessMove> legalMoves(int from) {
        if (this.outcome != null || this.board[from] * this.turn <= 0) {
            return CollectionsKt.emptyList();
        }
        Iterable iterableMovesFrom = movesFrom(from);
        Collection arrayList = new ArrayList();
        for (Object obj : iterableMovesFrom) {
            int[] iArrBoardAfter = boardAfter((ChessMove) obj);
            if (!INSTANCE.isAttacked(iArrBoardAfter, ArraysKt.indexOf(iArrBoardAfter, this.turn * 6), -this.turn)) {
                arrayList.add(obj);
            }
        }
        return (List) arrayList;
    }

    public final void play(ChessMove move) {
        boolean z;
        Intrinsics.checkNotNullParameter(move, "move");
        if (legalMoves(move.getFrom()).contains(move)) {
            int mover = this.board[move.getFrom()];
            int captured = this.board[move.getTo()];
            ArraysKt.copyInto$default(boardAfter(move), this.board, 0, 0, 0, 14, (Object) null);
            updateCastlingRights(move, mover, captured);
            this.enPassant = (Math.abs(mover) == 1 && Math.abs(move.getTo() - move.getFrom()) == 16) ? (move.getTo() + move.getFrom()) / 2 : -1;
            this.quietMoves = (Math.abs(mover) == 1 || captured != 0) ? 0 : this.quietMoves + 1;
            this.turn = -this.turn;
            this.lastMove = move;
            String key = key();
            Integer num = this.history.get(key);
            int repetitions = (num != null ? num.intValue() : 0) + 1;
            this.history.put(key, Integer.valueOf(repetitions));
            Iterable indices = ArraysKt.getIndices(this.board);
            if (!(indices instanceof Collection) || !((Collection) indices).isEmpty()) {
                Iterator it = indices.iterator();
                while (true) {
                    if (it.hasNext()) {
                        if (!legalMoves(((IntIterator) it).nextInt()).isEmpty()) {
                            z = false;
                            break;
                        }
                    } else {
                        z = true;
                        break;
                    }
                }
            } else {
                z = true;
            }
            ChessOutcome chessOutcome = null;
            if (z) {
                if (inCheck$default(this, 0, 1, null)) {
                    chessOutcome = this.turn < 0 ? ChessOutcome.WHITE : ChessOutcome.BLACK;
                } else {
                    chessOutcome = ChessOutcome.STALEMATE;
                }
            } else if (insufficientMaterial()) {
                chessOutcome = ChessOutcome.MATERIAL;
            } else if (repetitions >= 3) {
                chessOutcome = ChessOutcome.REPETITION;
            } else if (this.quietMoves >= 100) {
                chessOutcome = ChessOutcome.FIFTY_MOVES;
            }
            this.outcome = chessOutcome;
        }
    }

    public final void playComputer() {
        Object next;
        if (isComputerTurn()) {
            Iterable indices = ArraysKt.getIndices(this.board);
            Collection arrayList = new ArrayList();
            Iterator<Integer> it = indices.iterator();
            while (it.hasNext()) {
                CollectionsKt.addAll(arrayList, legalMoves(((IntIterator) it).nextInt()));
            }
            Iterable moves = CollectionsKt.shuffled((List) arrayList);
            Iterator it2 = moves.iterator();
            if (it2.hasNext()) {
                next = it2.next();
                if (it2.hasNext()) {
                    ChessMove chessMove = (ChessMove) next;
                    int[] iArrBoardAfter = boardAfter(chessMove);
                    int iAbs = Math.abs(this.board[chessMove.getTo()]);
                    boolean zIsAttacked = INSTANCE.isAttacked(iArrBoardAfter, chessMove.getTo(), -this.turn);
                    boolean zIsAttacked2 = INSTANCE.isAttacked(iArrBoardAfter, ArraysKt.indexOf(iArrBoardAfter, (-this.turn) * 6), this.turn);
                    int iAbs2 = (((values[iAbs] + (chessMove.getPromotion() == 0 ? 0 : values[chessMove.getPromotion()] - values[1])) * 10) - ((zIsAttacked ? values[Math.abs(iArrBoardAfter[chessMove.getTo()])] : 0) * 5)) + ((7 - Math.abs(3 - (chessMove.getTo() % 8))) - Math.abs(3 - (chessMove.getTo() / 8))) + (zIsAttacked2 ? 5 : 0);
                    do {
                        Object next2 = it2.next();
                        ChessMove chessMove2 = (ChessMove) next2;
                        int[] iArrBoardAfter2 = boardAfter(chessMove2);
                        int iAbs3 = Math.abs(this.board[chessMove2.getTo()]);
                        boolean zIsAttacked3 = INSTANCE.isAttacked(iArrBoardAfter2, chessMove2.getTo(), -this.turn);
                        boolean zIsAttacked4 = INSTANCE.isAttacked(iArrBoardAfter2, ArraysKt.indexOf(iArrBoardAfter2, (-this.turn) * 6), this.turn);
                        int iAbs4 = (((values[iAbs3] + (chessMove2.getPromotion() == 0 ? 0 : values[chessMove2.getPromotion()] - values[1])) * 10) - ((zIsAttacked3 ? values[Math.abs(iArrBoardAfter2[chessMove2.getTo()])] : 0) * 5)) + ((7 - Math.abs(3 - (chessMove2.getTo() % 8))) - Math.abs(3 - (chessMove2.getTo() / 8))) + (zIsAttacked4 ? 5 : 0);
                        if (iAbs2 < iAbs4) {
                            next = next2;
                            iAbs2 = iAbs4;
                        }
                    } while (it2.hasNext());
                }
            } else {
                next = null;
            }
            ChessMove best = (ChessMove) next;
            if (best != null) {
                play(best);
            }
        }
    }

    /* JADX WARN: Multi-variable type inference failed */
    /* JADX WARN: Type inference failed for: r11v3 */
    /* JADX WARN: Type inference failed for: r11v4 */
    /* JADX WARN: Type inference failed for: r11v5 */
    /* JADX WARN: Type inference failed for: r6v14 */
    /* JADX WARN: Type inference failed for: r6v15 */
    /* JADX WARN: Type inference failed for: r6v18 */
    private final List<ChessMove> movesFrom(int from) {
        List<Pair<Integer, Integer>> listPlus;
        int i;
        boolean z;
        char c;
        int i2;
        int i3;
        int i4;
        char c2;
        int i5 = from;
        int piece = Math.abs(this.board[i5]);
        int row = i5 / 8;
        int col = i5 % 8;
        List listCreateListBuilder = CollectionsKt.createListBuilder();
        boolean z2 = false;
        int i6 = 8;
        if (piece == 1) {
            int i7 = row - this.turn;
            if (!(i7 >= 0 && i7 < 8)) {
                c = 1;
                z = false;
            } else {
                int i8 = (i7 * 8) + col;
                if (this.board[i8] != 0) {
                    c2 = 1;
                } else {
                    movesFrom$lambda$3$addPawn(listCreateListBuilder, i5, i8);
                    int i9 = this.turn == 1 ? 6 : 1;
                    int i10 = i8 - (this.turn * 8);
                    if (row == i9) {
                        c2 = 1;
                        if (this.board[i10] == 0) {
                            movesFrom$lambda$3$addPawn(listCreateListBuilder, i5, i10);
                        }
                    } else {
                        c2 = 1;
                    }
                }
                Integer[] numArr = new Integer[2];
                numArr[0] = Integer.valueOf(col - 1);
                numArr[c2] = Integer.valueOf(col + 1);
                Iterator it = CollectionsKt.listOf((Object[]) numArr).iterator();
                while (it.hasNext()) {
                    int iIntValue = ((Number) it.next()).intValue();
                    if (((iIntValue < 0 || iIntValue >= 8) ? z2 : c2) == 0) {
                        z2 = false;
                    } else {
                        int i11 = (i7 * 8) + iIntValue;
                        if (this.board[i11] * this.turn < 0 || i11 == this.enPassant) {
                            movesFrom$lambda$3$addPawn(listCreateListBuilder, i5, i11);
                            z2 = false;
                        } else {
                            z2 = false;
                        }
                    }
                }
                c = c2;
                z = false;
            }
        } else {
            boolean z3 = true;
            switch (piece) {
                case 2:
                    listPlus = jumps;
                    break;
                case 3:
                    listPlus = diagonal;
                    break;
                case 4:
                    listPlus = straight;
                    break;
                default:
                    listPlus = CollectionsKt.plus((Collection) diagonal, (Iterable) straight);
                    break;
            }
            List<Pair<Integer, Integer>> list = listPlus;
            switch (piece) {
                case 2:
                case 6:
                    i = 1;
                    break;
                default:
                    i = 7;
                    break;
            }
            for (Pair<Integer, Integer> pair : list) {
                int iIntValue2 = pair.component1().intValue();
                int iIntValue3 = pair.component2().intValue();
                int i12 = 1;
                if (1 <= i) {
                    while (true) {
                        int i13 = (iIntValue2 * i12) + row;
                        int i14 = (iIntValue3 * i12) + col;
                        if (!((i13 < 0 || i13 >= i6) ? false : z3)) {
                            i5 = from;
                            i6 = 8;
                            z3 = true;
                            break;
                        }
                        if (!((i14 < 0 || i14 >= i6) ? false : z3)) {
                            break;
                        }
                        int i15 = (i13 * 8) + i14;
                        if (this.board[i15] * this.turn <= 0) {
                            int i16 = i12;
                            i4 = i15;
                            i2 = i;
                            i3 = i16;
                            listCreateListBuilder.add(new ChessMove(i5, i4, 0, 4, null));
                        } else {
                            i2 = i;
                            i3 = i12;
                            i4 = i15;
                        }
                        if (this.board[i4] == 0) {
                            if (i3 == i2) {
                                i5 = from;
                                i = i2;
                                i6 = 8;
                                z3 = true;
                                break;
                            }
                            i12 = i3 + 1;
                            i5 = from;
                            i = i2;
                            i6 = 8;
                            z3 = true;
                        } else {
                            i5 = from;
                            i = i2;
                            i6 = 8;
                            z3 = true;
                            break;
                        }
                    }
                } else {
                    i5 = from;
                    i6 = 8;
                    z3 = true;
                }
            }
            if (piece == 6 && col == 4) {
                c = 1;
                if (row == (this.turn == 1 ? 7 : 0)) {
                    z = false;
                    if (inCheck$default(this, 0, 1, null)) {
                        c = 1;
                        z = false;
                    } else {
                        int i17 = this.turn;
                        int i18 = this.castles;
                        if (i17 != 1) {
                            i18 >>= 2;
                        }
                        int i19 = i18;
                        if ((i19 & 1) != 0 && this.board[from + 1] == 0 && this.board[from + 2] == 0 && this.board[from + 3] == this.turn * 4 && !INSTANCE.isAttacked(this.board, from + 1, -this.turn)) {
                            listCreateListBuilder.add(new ChessMove(from, from + 2, 0, 4, null));
                        }
                        if ((i19 & 2) != 0 && this.board[from - 1] == 0 && this.board[from - 2] == 0 && this.board[from - 3] == 0 && this.board[from - 4] == this.turn * 4 && !INSTANCE.isAttacked(this.board, from - 1, -this.turn)) {
                            listCreateListBuilder.add(new ChessMove(from, from - 2, 0, 4, null));
                        }
                    }
                } else {
                    c = 1;
                    z = false;
                }
            } else {
                z = false;
                c = 1;
            }
        }
        Iterable iterableBuild = CollectionsKt.build(listCreateListBuilder);
        Collection arrayList = new ArrayList();
        for (Object obj : iterableBuild) {
            if ((Math.abs(this.board[((ChessMove) obj).getTo()]) != 6 ? c : z) != 0) {
                arrayList.add(obj);
            }
        }
        return (List) arrayList;
    }

    private static final void movesFrom$lambda$3$addPawn(List<ChessMove> list, int $from, int to) {
        if (!CollectionsKt.listOf((Object[]) new Integer[]{0, 7}).contains(Integer.valueOf(to / 8))) {
            list.add(new ChessMove($from, to, 0, 4, null));
            return;
        }
        Iterator it = CollectionsKt.listOf((Object[]) new Integer[]{5, 4, 3, 2}).iterator();
        while (it.hasNext()) {
            int promotion = ((Number) it.next()).intValue();
            list.add(new ChessMove($from, to, promotion));
        }
    }

    /* JADX WARN: Can't fix incorrect switch cases order, some code will duplicate */
    private final int[] boardAfter(ChessMove move) {
        int[] iArr = this.board;
        int[] next = Arrays.copyOf(iArr, iArr.length);
        Intrinsics.checkNotNullExpressionValue(next, "copyOf(...)");
        int piece = next[move.getFrom()];
        next[move.getFrom()] = 0;
        next[move.getTo()] = move.getPromotion() == 0 ? piece : this.turn * move.getPromotion();
        if (Math.abs(piece) == 1 && move.getTo() == this.enPassant) {
            next[move.getTo() + (this.turn * 8)] = 0;
        }
        if (Math.abs(piece) == 6) {
            switch (move.getTo() - move.getFrom()) {
                case -2:
                    next[move.getFrom() - 1] = next[move.getFrom() - 4];
                    next[move.getFrom() - 4] = 0;
                    break;
                case 2:
                    next[move.getFrom() + 1] = next[move.getFrom() + 3];
                    next[move.getFrom() + 3] = 0;
                    break;
            }
        }
        return next;
    }

    private final void updateCastlingRights(ChessMove move, int mover, int captured) {
        if (mover == 6) {
            this.castles &= 12;
        }
        if (mover == -6) {
            this.castles &= 3;
        }
        if (Math.abs(mover) == 4) {
            clearRookRight(move.getFrom());
        }
        if (Math.abs(captured) == 4) {
            clearRookRight(move.getTo());
        }
    }

    private final void clearRookRight(int square) {
        int i;
        int i2 = this.castles;
        switch (square) {
            case 0:
                i = 7;
                break;
            case 7:
                i = 11;
                break;
            case LudoMatch.FINISH /* 56 */:
                i = 13;
                break;
            case HtmlCompat.FROM_HTML_MODE_COMPACT /* 63 */:
                i = 14;
                break;
            default:
                i = 15;
                break;
        }
        this.castles = i2 & i;
    }

    private final boolean insufficientMaterial() {
        boolean z;
        Iterable indices = ArraysKt.getIndices(this.board);
        Collection arrayList = new ArrayList();
        Iterator<Integer> it = indices.iterator();
        while (true) {
            boolean z2 = false;
            if (!it.hasNext()) {
                break;
            }
            Integer next = it.next();
            int iIntValue = next.intValue();
            if (this.board[iIntValue] != 0 && Math.abs(this.board[iIntValue]) != 6) {
                z2 = true;
            }
            if (z2) {
                arrayList.add(next);
            }
        }
        List pieces = (List) arrayList;
        if (pieces.isEmpty()) {
            return true;
        }
        if (pieces.size() == 1) {
            int iAbs = Math.abs(this.board[((Number) CollectionsKt.first(pieces)).intValue()]);
            return 2 <= iAbs && iAbs < 4;
        }
        List list = pieces;
        if (!(list instanceof Collection) || !list.isEmpty()) {
            Iterator it2 = list.iterator();
            while (true) {
                if (!it2.hasNext()) {
                    z = true;
                    break;
                }
                if ((Math.abs(this.board[((Number) it2.next()).intValue()]) == 3 ? 1 : 0) == 0) {
                    z = false;
                    break;
                }
            }
        } else {
            z = true;
        }
        if (!z) {
            return false;
        }
        List list2 = pieces;
        Collection arrayList2 = new ArrayList(CollectionsKt.collectionSizeOrDefault(list2, 10));
        Iterator it3 = list2.iterator();
        while (it3.hasNext()) {
            int iIntValue2 = ((Number) it3.next()).intValue();
            arrayList2.add(Integer.valueOf(((iIntValue2 % 8) + (iIntValue2 / 8)) % 2));
        }
        return CollectionsKt.distinct((List) arrayList2).size() == 1;
    }

    /* JADX WARN: Code duplicated, block: B:31:0x0077  */
    /* JADX WARN: Code duplicated, block: B:37:0x0081  */
    private final String key() {
        boolean availablePassant;
        boolean z;
        boolean z2;
        boolean z3;
        if (this.enPassant >= 0) {
            Iterable indices = ArraysKt.getIndices(this.board);
            if (!(indices instanceof Collection) || !((Collection) indices).isEmpty()) {
                Iterator it = indices.iterator();
                while (true) {
                    if (it.hasNext()) {
                        int iNextInt = ((IntIterator) it).nextInt();
                        if (this.board[iNextInt] == this.turn * 1) {
                            Iterable iterableLegalMoves = legalMoves(iNextInt);
                            if (!(iterableLegalMoves instanceof Collection) || !((Collection) iterableLegalMoves).isEmpty()) {
                                Iterator it2 = iterableLegalMoves.iterator();
                                while (true) {
                                    if (it2.hasNext()) {
                                        if (((ChessMove) it2.next()).getTo() == this.enPassant) {
                                            z3 = true;
                                            break;
                                        }
                                    } else {
                                        z3 = false;
                                        break;
                                    }
                                }
                            } else {
                                z3 = false;
                            }
                            if (z3) {
                                z2 = true;
                            } else {
                                z2 = false;
                            }
                        } else {
                            z2 = false;
                        }
                        if (z2) {
                            z = true;
                            break;
                        }
                    } else {
                        z = false;
                        break;
                    }
                }
            } else {
                z = false;
            }
            if (z) {
                availablePassant = true;
            } else {
                availablePassant = false;
            }
        } else {
            availablePassant = false;
        }
        return ArraysKt.joinToString$default(this.board, (CharSequence) ",", (CharSequence) null, (CharSequence) null, 0, (CharSequence) null, (Function1) null, 62, (Object) null) + "/" + this.turn + "/" + this.castles + "/" + (availablePassant ? Integer.valueOf(this.enPassant) : "-");
    }

    /* JADX INFO: compiled from: ChessMatch.kt */
    @Metadata(d1 = {"\u00002\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\n\u0002\u0010\u0015\n\u0000\n\u0002\u0010 \n\u0002\u0018\u0002\n\u0002\u0010\b\n\u0002\b\u0003\n\u0002\u0010\u000b\n\u0002\b\u0004\n\u0002\u0010\u000e\n\u0002\b\u0002\b\u0086\u0003\u0018\u00002\u00020\u0001B\t\b\u0002¢\u0006\u0004\b\u0002\u0010\u0003J \u0010\f\u001a\u00020\r2\u0006\u0010\u000e\u001a\u00020\u00052\u0006\u0010\u000f\u001a\u00020\t2\u0006\u0010\u0010\u001a\u00020\tH\u0002J\u000e\u0010\u0011\u001a\u00020\u00122\u0006\u0010\u0013\u001a\u00020\tR\u000e\u0010\u0004\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R \u0010\u0006\u001a\u0014\u0012\u0010\u0012\u000e\u0012\u0004\u0012\u00020\t\u0012\u0004\u0012\u00020\t0\b0\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R \u0010\n\u001a\u0014\u0012\u0010\u0012\u000e\u0012\u0004\u0012\u00020\t\u0012\u0004\u0012\u00020\t0\b0\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R \u0010\u000b\u001a\u0014\u0012\u0010\u0012\u000e\u0012\u0004\u0012\u00020\t\u0012\u0004\u0012\u00020\t0\b0\u0007X\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u0014"}, d2 = {"Lcom/example/yada/ChessMatch$Companion;", "", "<init>", "()V", "values", "", "diagonal", "", "Lkotlin/Pair;", "", "straight", "jumps", "isAttacked", "", "square", TypedValues.AttributesType.S_TARGET, "by", "pieceName", "", "piece", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    public static final class Companion {
        public /* synthetic */ Companion(DefaultConstructorMarker defaultConstructorMarker) {
            this();
        }

        private Companion() {
        }

        /* JADX INFO: Access modifiers changed from: private */
        public final boolean isAttacked(int[] square, int target, int by) {
            boolean z;
            int row = target / 8;
            int col = target % 8;
            if (isAttacked$at(square, row + by, col - 1) == by * 1 || isAttacked$at(square, row + by, col + 1) == by * 1) {
                return true;
            }
            Iterable iterable = ChessMatch.jumps;
            if (!(iterable instanceof Collection) || !((Collection) iterable).isEmpty()) {
                Iterator it = iterable.iterator();
                while (true) {
                    if (it.hasNext()) {
                        Pair pair = (Pair) it.next();
                        if ((isAttacked$at(square, row + ((Number) pair.component1()).intValue(), col + ((Number) pair.component2()).intValue()) == by * 2 ? 1 : 0) != 0) {
                            z = true;
                            break;
                        }
                    } else {
                        z = false;
                        break;
                    }
                }
            } else {
                z = false;
            }
            if (z) {
                return true;
            }
            for (Pair pair2 : CollectionsKt.plus((Collection) ChessMatch.diagonal, (Iterable) ChessMatch.straight)) {
                int dr = ((Number) pair2.component1()).intValue();
                int dc = ((Number) pair2.component2()).intValue();
                for (int distance = 1; distance < 8; distance++) {
                    int piece = isAttacked$at(square, (dr * distance) + row, (dc * distance) + col);
                    if (piece != 0) {
                        if (piece != by * 5) {
                            if (piece != ((dr == 0 || dc == 0) ? 4 : 3) * by && (distance != 1 || piece != by * 6)) {
                                break;
                            }
                        }
                        return true;
                    }
                }
            }
            return false;
        }

        private static final int isAttacked$at(int[] $square, int r, int c) {
            if (!(r >= 0 && r < 8)) {
                return 0;
            }
            if (c >= 0 && c < 8) {
                return $square[(r * 8) + c];
            }
            return 0;
        }

        public final String pieceName(int piece) {
            switch (Math.abs(piece)) {
                case 1:
                    return "بيدق";
                case 2:
                    return "حصان";
                case 3:
                    return "فيل";
                case 4:
                    return "رخ";
                case 5:
                    return "وزير";
                case 6:
                    return "ملك";
                default:
                    return "";
            }
        }
    }
}
