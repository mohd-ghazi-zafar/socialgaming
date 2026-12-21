package com.example.yada;

import androidx.constraintlayout.widget.ConstraintLayout;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Iterator;
import java.util.List;
import kotlin.Metadata;
import kotlin.collections.CollectionsKt;
import kotlin.collections.IntIterator;
import kotlin.jvm.internal.Intrinsics;
import kotlin.ranges.IntRange;

/* JADX INFO: compiled from: Games.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000<\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0005\n\u0002\u0010 \n\u0002\u0018\u0002\n\u0000\n\u0002\u0010!\n\u0002\b\u0004\n\u0002\u0010\b\n\u0002\b\r\n\u0002\u0018\u0002\n\u0002\b\f\n\u0002\u0010\u0002\n\u0002\b\u0007\b\u0000\u0018\u00002\u00020\u0001B\u000f\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0004\b\u0004\u0010\u0005J\u0014\u0010)\u001a\b\u0012\u0004\u0012\u00020\u001f0\t2\u0006\u0010*\u001a\u00020\nJ\u0016\u0010+\u001a\u00020,2\u0006\u0010*\u001a\u00020\n2\u0006\u0010-\u001a\u00020\u001fJ\u0006\u0010.\u001a\u00020\u0003J\u0006\u0010/\u001a\u00020,J\u0006\u00100\u001a\u00020,J\u0006\u00101\u001a\u00020,J\b\u00102\u001a\u00020,H\u0002R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\u0006\u0010\u0007R\u0014\u0010\b\u001a\b\u0012\u0004\u0012\u00020\n0\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u001d\u0010\u000b\u001a\u000e\u0012\n\u0012\b\u0012\u0004\u0012\u00020\n0\f0\t¢\u0006\b\n\u0000\u001a\u0004\b\r\u0010\u000eR\u0014\u0010\u000f\u001a\b\u0012\u0004\u0012\u00020\n0\fX\u0082\u0004¢\u0006\u0002\n\u0000R\u0011\u0010\u0010\u001a\u00020\u00118F¢\u0006\u0006\u001a\u0004\b\u0012\u0010\u0013R\u0017\u0010\u0014\u001a\b\u0012\u0004\u0012\u00020\n0\f¢\u0006\b\n\u0000\u001a\u0004\b\u0015\u0010\u000eR\u001e\u0010\u0017\u001a\u00020\u00112\u0006\u0010\u0016\u001a\u00020\u0011@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0018\u0010\u0013R$\u0010\u0019\u001a\u0004\u0018\u00010\u00112\b\u0010\u0016\u001a\u0004\u0018\u00010\u0011@BX\u0086\u000e¢\u0006\n\n\u0002\u0010\u001c\u001a\u0004\b\u001a\u0010\u001bR\u001e\u0010\u001d\u001a\u00020\u00032\u0006\u0010\u0016\u001a\u00020\u0003@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u001e\u0010\u0007R\u001e\u0010 \u001a\u00020\u001f2\u0006\u0010\u0016\u001a\u00020\u001f@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b!\u0010\"R\u000e\u0010#\u001a\u00020\u0011X\u0082\u000e¢\u0006\u0002\n\u0000R\u0011\u0010$\u001a\u00020\u00038F¢\u0006\u0006\u001a\u0004\b$\u0010\u0007R\u0017\u0010%\u001a\b\u0012\u0004\u0012\u00020\n0\f8F¢\u0006\u0006\u001a\u0004\b&\u0010\u000eR\u0014\u0010'\u001a\u00020\u00038BX\u0082\u0004¢\u0006\u0006\u001a\u0004\b(\u0010\u0007¨\u00063"}, d2 = {"Lcom/example/yada/DominoMatch;", "Ljava/io/Serializable;", "withFriend", "", "<init>", "(Z)V", "getWithFriend", "()Z", "deck", "", "Lcom/example/yada/Tile;", "hands", "", "getHands", "()Ljava/util/List;", "stock", "stockSize", "", "getStockSize", "()I", "chain", "getChain", "value", "current", "getCurrent", "winner", "getWinner", "()Ljava/lang/Integer;", "Ljava/lang/Integer;", "concealed", "getConcealed", "Lcom/example/yada/End;", "lastEnd", "getLastEnd", "()Lcom/example/yada/End;", "passes", "isComputerTurn", "hand", "getHand", "canPlay", "getCanPlay", "endsFor", "tile", "play", "", "end", "draw", "pass", "revealHand", "playComputer", "advance", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class DominoMatch implements Serializable {
    private final List<Tile> chain;
    private boolean concealed;
    private int current;
    private final List<Tile> deck;
    private final List<List<Tile>> hands;
    private End lastEnd;
    private int passes;
    private final List<Tile> stock;
    private Integer winner;
    private final boolean withFriend;

    public DominoMatch(boolean z) {
        this.withFriend = z;
        boolean z2 = false;
        int i = 6;
        IntRange intRange = new IntRange(0, 6);
        ArrayList arrayList = new ArrayList();
        Iterator<Integer> it = intRange.iterator();
        while (it.hasNext()) {
            int iNextInt = ((IntIterator) it).nextInt();
            IntRange intRange2 = new IntRange(iNextInt, i);
            boolean z3 = z2;
            ArrayList arrayList2 = new ArrayList(CollectionsKt.collectionSizeOrDefault(intRange2, 10));
            Iterator<Integer> it2 = intRange2.iterator();
            while (it2.hasNext()) {
                arrayList2.add(new Tile(iNextInt, ((IntIterator) it2).nextInt()));
            }
            CollectionsKt.addAll(arrayList, arrayList2);
            z2 = z3;
            i = 6;
        }
        this.deck = CollectionsKt.shuffled(arrayList);
        List[] listArr = new List[2];
        listArr[z2 ? 1 : 0] = CollectionsKt.toMutableList((Collection) CollectionsKt.take(this.deck, 7));
        listArr[1] = CollectionsKt.toMutableList((Collection) CollectionsKt.take(CollectionsKt.drop(this.deck, 7), 7));
        this.hands = CollectionsKt.listOf((Object[]) listArr);
        this.stock = CollectionsKt.toMutableList((Collection) CollectionsKt.drop(this.deck, 14));
        this.chain = new ArrayList();
        this.lastEnd = End.RIGHT;
    }

    public final boolean getWithFriend() {
        return this.withFriend;
    }

    public final List<List<Tile>> getHands() {
        return this.hands;
    }

    public final int getStockSize() {
        return this.stock.size();
    }

    public final List<Tile> getChain() {
        return this.chain;
    }

    public final int getCurrent() {
        return this.current;
    }

    public final Integer getWinner() {
        return this.winner;
    }

    public final boolean getConcealed() {
        return this.concealed;
    }

    public final End getLastEnd() {
        return this.lastEnd;
    }

    public final boolean isComputerTurn() {
        return !this.withFriend && this.current == 1 && this.winner == null;
    }

    public final List<Tile> getHand() {
        return this.hands.get(this.current);
    }

    private final boolean getCanPlay() {
        Iterable hand = getHand();
        if ((hand instanceof Collection) && ((Collection) hand).isEmpty()) {
            return false;
        }
        Iterator it = hand.iterator();
        while (it.hasNext()) {
            if (!endsFor((Tile) it.next()).isEmpty()) {
                return true;
            }
        }
        return false;
    }

    public final List<End> endsFor(Tile tile) {
        Intrinsics.checkNotNullParameter(tile, "tile");
        if (this.chain.isEmpty()) {
            return CollectionsKt.listOf(End.RIGHT);
        }
        List listCreateListBuilder = CollectionsKt.createListBuilder();
        if (CollectionsKt.listOf((Object[]) new Integer[]{Integer.valueOf(tile.getLeft()), Integer.valueOf(tile.getRight())}).contains(Integer.valueOf(((Tile) CollectionsKt.first((List) this.chain)).getLeft()))) {
            listCreateListBuilder.add(End.LEFT);
        }
        if (CollectionsKt.listOf((Object[]) new Integer[]{Integer.valueOf(tile.getLeft()), Integer.valueOf(tile.getRight())}).contains(Integer.valueOf(((Tile) CollectionsKt.last((List) this.chain)).getRight()))) {
            listCreateListBuilder.add(End.RIGHT);
        }
        return CollectionsKt.build(listCreateListBuilder);
    }

    public final void play(Tile tile, End end) {
        Intrinsics.checkNotNullParameter(tile, "tile");
        Intrinsics.checkNotNullParameter(end, "end");
        if (!(this.winner == null && !this.concealed && getHand().contains(tile) && endsFor(tile).contains(end))) {
            throw new IllegalStateException("Check failed.");
        }
        if (this.chain.isEmpty()) {
            this.chain.add(tile);
        } else {
            End end2 = End.LEFT;
            List<Tile> list = this.chain;
            if (end == end2) {
                list.add(0, tile.getRight() == ((Tile) CollectionsKt.first((List) this.chain)).getLeft() ? tile : tile.reversed());
            } else {
                list.add(tile.getLeft() == ((Tile) CollectionsKt.last((List) this.chain)).getRight() ? tile : tile.reversed());
            }
        }
        this.lastEnd = end;
        this.passes = 0;
        getHand().remove(tile);
        if (getHand().isEmpty()) {
            this.winner = Integer.valueOf(this.current);
        } else {
            advance();
        }
    }

    public final boolean draw() {
        if (this.winner != null || this.concealed || this.stock.isEmpty() || getCanPlay()) {
            return false;
        }
        getHand().add(this.stock.remove(CollectionsKt.getLastIndex(this.stock)));
        return true;
    }

    public final void pass() {
        int i;
        if (this.winner != null || this.concealed || !this.stock.isEmpty() || getCanPlay()) {
            return;
        }
        this.passes++;
        if (this.passes < 2) {
            advance();
            return;
        }
        Iterator<T> it = this.hands.get(0).iterator();
        int pips = 0;
        while (it.hasNext()) {
            pips += ((Tile) it.next()).getPips();
        }
        Iterator<T> it2 = this.hands.get(1).iterator();
        int pips2 = 0;
        while (it2.hasNext()) {
            pips2 += ((Tile) it2.next()).getPips();
        }
        int difference = pips - pips2;
        if (difference < 0) {
            i = 0;
        } else {
            i = difference > 0 ? 1 : -1;
        }
        this.winner = i;
    }

    public final void revealHand() {
        this.concealed = false;
    }

    public final void playComputer() {
        Object next;
        if (isComputerTurn()) {
            while (draw()) {
            }
            Iterable hand = getHand();
            Collection arrayList = new ArrayList();
            for (Object obj : hand) {
                if (!endsFor((Tile) obj).isEmpty()) {
                    arrayList.add(obj);
                }
            }
            Iterator it = ((List) arrayList).iterator();
            if (it.hasNext()) {
                next = it.next();
                if (it.hasNext()) {
                    int pips = ((Tile) next).getPips();
                    do {
                        Object next2 = it.next();
                        int pips2 = ((Tile) next2).getPips();
                        if (pips < pips2) {
                            next = next2;
                            pips = pips2;
                        }
                    } while (it.hasNext());
                }
            } else {
                next = null;
            }
            Tile best = (Tile) next;
            if (best == null) {
                pass();
            } else {
                play(best, (End) CollectionsKt.first((List) endsFor(best)));
            }
        }
    }

    private final void advance() {
        this.current = 1 - this.current;
        this.concealed = this.withFriend;
    }
}
