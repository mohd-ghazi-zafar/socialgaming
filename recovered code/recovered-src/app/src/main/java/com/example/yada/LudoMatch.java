package com.example.yada;

import androidx.constraintlayout.widget.ConstraintLayout;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Iterator;
import java.util.List;
import kotlin.Metadata;
import kotlin.Pair;
import kotlin.TuplesKt;
import kotlin.collections.ArraysKt;
import kotlin.collections.CollectionsKt;
import kotlin.collections.IntIterator;
import kotlin.jvm.internal.DefaultConstructorMarker;
import kotlin.jvm.internal.Intrinsics;
import kotlin.jvm.internal.Ref;
import kotlin.random.Random;

/* JADX INFO: compiled from: LudoMatch.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000<\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0005\n\u0002\u0010 \n\u0002\u0010\u0015\n\u0002\b\u0003\n\u0002\u0010\b\n\u0002\b\u0010\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0006\b\u0000\u0018\u0000 ,2\u00020\u0001:\u0001,B\u000f\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0004\b\u0004\u0010\u0005J\f\u0010\u001d\u001a\b\u0012\u0004\u0012\u00020\u000e0\tJ\u0010\u0010\u001e\u001a\u00020\u001f2\b\b\u0002\u0010 \u001a\u00020!J\u000e\u0010\"\u001a\u00020\u001f2\u0006\u0010#\u001a\u00020\u000eJ\u0006\u0010$\u001a\u00020\u001fJ\b\u0010%\u001a\u00020\u001fH\u0002J\"\u0010&\u001a\u000e\u0012\u0004\u0012\u00020\u000e\u0012\u0004\u0012\u00020\u000e0'2\u0006\u0010(\u001a\u00020\u000e2\u0006\u0010#\u001a\u00020\u000eJ\u001f\u0010)\u001a\u0004\u0018\u00010\u000e2\u0006\u0010(\u001a\u00020\u000e2\u0006\u0010*\u001a\u00020\u000eH\u0002¢\u0006\u0002\u0010+R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\u0006\u0010\u0007R\u0017\u0010\b\u001a\b\u0012\u0004\u0012\u00020\n0\t¢\u0006\b\n\u0000\u001a\u0004\b\u000b\u0010\fR\u001e\u0010\u000f\u001a\u00020\u000e2\u0006\u0010\r\u001a\u00020\u000e@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0010\u0010\u0011R\u001e\u0010\u0012\u001a\u00020\u000e2\u0006\u0010\r\u001a\u00020\u000e@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0013\u0010\u0011R\u001e\u0010\u0014\u001a\u00020\u00032\u0006\u0010\r\u001a\u00020\u0003@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u0015\u0010\u0007R$\u0010\u0016\u001a\u0004\u0018\u00010\u000e2\b\u0010\r\u001a\u0004\u0018\u00010\u000e@BX\u0086\u000e¢\u0006\n\n\u0002\u0010\u0019\u001a\u0004\b\u0017\u0010\u0018R\u001e\u0010\u001a\u001a\u00020\u00032\u0006\u0010\r\u001a\u00020\u0003@BX\u0086\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u001b\u0010\u0007R\u0011\u0010\u001c\u001a\u00020\u00038F¢\u0006\u0006\u001a\u0004\b\u001c\u0010\u0007¨\u0006-"}, d2 = {"Lcom/example/yada/LudoMatch;", "Ljava/io/Serializable;", "withFriend", "", "<init>", "(Z)V", "getWithFriend", "()Z", "tokens", "", "", "getTokens", "()Ljava/util/List;", "value", "", "current", "getCurrent", "()I", "die", "getDie", "mustMove", "getMustMove", "winner", "getWinner", "()Ljava/lang/Integer;", "Ljava/lang/Integer;", "blocked", "getBlocked", "isComputerTurn", "positionsToMove", "roll", "", "random", "Lkotlin/random/Random;", "move", "index", "playComputer", "advance", "cell", "Lkotlin/Pair;", "player", "sharedPosition", "progress", "(II)Ljava/lang/Integer;", "Companion", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class LudoMatch implements Serializable {
    public static final int FINISH = 56;
    private static final List<Pair<Integer, Integer>> TRACK;
    private boolean blocked;
    private int current;
    private int die;
    private boolean mustMove;
    private final List<int[]> tokens;
    private Integer winner;
    private final boolean withFriend;

    /* JADX INFO: renamed from: Companion, reason: from kotlin metadata */
    public static final Companion INSTANCE = new Companion(null);
    private static final List<Pair<Integer, Integer>> quadrant = CollectionsKt.listOf((Object[]) new Pair[]{TuplesKt.to(6, 1), TuplesKt.to(6, 2), TuplesKt.to(6, 3), TuplesKt.to(6, 4), TuplesKt.to(6, 5), TuplesKt.to(5, 6), TuplesKt.to(4, 6), TuplesKt.to(3, 6), TuplesKt.to(2, 6), TuplesKt.to(1, 6), TuplesKt.to(0, 6), TuplesKt.to(0, 7), TuplesKt.to(0, 8)});

    public LudoMatch(boolean withFriend) {
        this.withFriend = withFriend;
        ArrayList arrayList = new ArrayList(2);
        for (int i = 0; i < 2; i++) {
            int[] iArr = new int[4];
            for (int i2 = 0; i2 < 4; i2++) {
                iArr[i2] = -1;
            }
            arrayList.add(iArr);
        }
        this.tokens = arrayList;
    }

    public final boolean getWithFriend() {
        return this.withFriend;
    }

    public final List<int[]> getTokens() {
        return this.tokens;
    }

    public final int getCurrent() {
        return this.current;
    }

    public final int getDie() {
        return this.die;
    }

    public final boolean getMustMove() {
        return this.mustMove;
    }

    public final Integer getWinner() {
        return this.winner;
    }

    public final boolean getBlocked() {
        return this.blocked;
    }

    public final boolean isComputerTurn() {
        return !this.withFriend && this.current == 1 && this.winner == null;
    }

    public final List<Integer> positionsToMove() {
        if (!this.mustMove) {
            return CollectionsKt.emptyList();
        }
        Iterable indices = ArraysKt.getIndices(this.tokens.get(this.current));
        Collection arrayList = new ArrayList();
        for (Integer num : indices) {
            int i = this.tokens.get(this.current)[num.intValue()];
            boolean z = true;
            if (i != -1 ? i >= 56 || this.die + i > 56 : this.die != 6) {
                z = false;
            }
            if (z) {
                arrayList.add(num);
            }
        }
        return (List) arrayList;
    }

    public static /* synthetic */ void roll$default(LudoMatch ludoMatch, Random random, int i, Object obj) {
        if ((i & 1) != 0) {
            random = Random.INSTANCE;
        }
        ludoMatch.roll(random);
    }

    public final void roll(Random random) {
        Intrinsics.checkNotNullParameter(random, "random");
        if (this.winner != null || this.mustMove) {
            return;
        }
        this.die = random.nextInt(1, 7);
        this.mustMove = true;
        this.blocked = positionsToMove().isEmpty();
        if (this.blocked) {
            advance();
        }
    }

    public final void move(int index) {
        if (!positionsToMove().contains(Integer.valueOf(index)) || this.winner != null) {
            return;
        }
        int start = this.tokens.get(this.current)[index];
        int next = start == -1 ? 0 : this.die + start;
        this.tokens.get(this.current)[index] = next;
        Integer position = sharedPosition(this.current, next);
        boolean z = true;
        int opponent = 1 - this.current;
        if (position != null && !INSTANCE.safe(position.intValue())) {
            Iterator<Integer> it = ArraysKt.getIndices(this.tokens.get(opponent)).iterator();
            while (it.hasNext()) {
                int iNextInt = ((IntIterator) it).nextInt();
                if (Intrinsics.areEqual(sharedPosition(opponent, this.tokens.get(opponent)[iNextInt]), position)) {
                    this.tokens.get(opponent)[iNextInt] = -1;
                }
            }
        }
        for (int i : this.tokens.get(this.current)) {
            if ((i == 56 ? 1 : 0) == 0) {
                z = false;
                break;
            }
        }
        if (z) {
            this.winner = Integer.valueOf(this.current);
            this.mustMove = false;
        } else {
            advance();
        }
    }

    public final void playComputer() {
        int i;
        boolean z;
        Object obj;
        Object obj2;
        int i2;
        boolean z2;
        if (isComputerTurn()) {
            Object next = null;
            if (!this.mustMove) {
                roll$default(this, null, 1, null);
                return;
            }
            Iterable iterablePositionsToMove = positionsToMove();
            Iterator it = iterablePositionsToMove.iterator();
            if (it.hasNext()) {
                next = it.next();
                if (it.hasNext()) {
                    int i3 = this.tokens.get(this.current)[((Number) next).intValue()];
                    int i4 = i3 == -1 ? 0 : this.die + i3;
                    Integer numSharedPosition = sharedPosition(this.current, i4);
                    if (i4 == 56) {
                        i = 100;
                    } else {
                        if (numSharedPosition != null && !INSTANCE.safe(numSharedPosition.intValue())) {
                            int[] iArr = this.tokens.get(0);
                            int length = iArr.length;
                            int i5 = 0;
                            while (true) {
                                if (i5 >= length) {
                                    z = false;
                                    break;
                                }
                                Iterable iterable = iterablePositionsToMove;
                                if (Intrinsics.areEqual(sharedPosition(0, iArr[i5]), numSharedPosition)) {
                                    z = true;
                                    break;
                                } else {
                                    i5++;
                                    iterablePositionsToMove = iterable;
                                }
                            }
                            if (z) {
                                i = 95;
                            }
                        }
                        i = i3 == -1 ? 65 : i4;
                    }
                    do {
                        Object next2 = it.next();
                        int i6 = this.tokens.get(this.current)[((Number) next2).intValue()];
                        int i7 = i6 == -1 ? 0 : this.die + i6;
                        Integer numSharedPosition2 = sharedPosition(this.current, i7);
                        if (i7 == 56) {
                            obj = next2;
                            obj2 = next;
                            i2 = 100;
                        } else {
                            if (numSharedPosition2 == null || INSTANCE.safe(numSharedPosition2.intValue())) {
                                obj = next2;
                                obj2 = next;
                            } else {
                                int[] iArr2 = this.tokens.get(0);
                                int length2 = iArr2.length;
                                int i8 = 0;
                                while (true) {
                                    if (i8 >= length2) {
                                        obj = next2;
                                        obj2 = next;
                                        z2 = false;
                                        break;
                                    }
                                    obj = next2;
                                    obj2 = next;
                                    if (Intrinsics.areEqual(sharedPosition(0, iArr2[i8]), numSharedPosition2)) {
                                        z2 = true;
                                        break;
                                    } else {
                                        i8++;
                                        next = obj2;
                                        next2 = obj;
                                    }
                                }
                                if (z2) {
                                    i2 = 95;
                                }
                            }
                            i2 = i6 == -1 ? 65 : i7;
                        }
                        if (i < i2) {
                            int i9 = i2;
                            next = obj;
                            i = i9;
                        } else {
                            next = obj2;
                        }
                    } while (it.hasNext());
                }
            }
            Integer chosen = (Integer) next;
            if (chosen != null) {
                move(chosen.intValue());
            }
        }
    }

    private final void advance() {
        this.mustMove = false;
        if (this.die != 6) {
            this.current = 1 - this.current;
        }
    }

    public final Pair<Integer, Integer> cell(int player, int index) {
        int progress = this.tokens.get(player)[index];
        if (progress < 0) {
            int offset = player == 0 ? 0 : 9;
            return TuplesKt.to(Integer.valueOf(((index / 2) * 2) + 1 + offset), Integer.valueOf(((index % 2) * 2) + 1 + offset));
        }
        Integer shared = sharedPosition(player, progress);
        if (shared != null) {
            return TRACK.get(shared.intValue());
        }
        int lane = (progress + 1) - 51;
        return TuplesKt.to(7, player == 0 ? Integer.valueOf(lane) : Integer.valueOf(14 - lane));
    }

    private final Integer sharedPosition(int player, int progress) {
        boolean z = false;
        if (progress >= 0 && progress < 51) {
            z = true;
        }
        if (z) {
            return Integer.valueOf(((player * 26) + progress) % 52);
        }
        return null;
    }

    /* JADX INFO: compiled from: LudoMatch.kt */
    @Metadata(d1 = {"\u0000&\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\n\u0002\u0010\b\n\u0000\n\u0002\u0010 \n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0010\u000b\n\u0002\b\u0002\b\u0086\u0003\u0018\u00002\u00020\u0001B\t\b\u0002¢\u0006\u0004\b\u0002\u0010\u0003J\u000e\u0010\f\u001a\u00020\r2\u0006\u0010\u000e\u001a\u00020\u0005R\u000e\u0010\u0004\u001a\u00020\u0005X\u0086T¢\u0006\u0002\n\u0000R \u0010\u0006\u001a\u0014\u0012\u0010\u0012\u000e\u0012\u0004\u0012\u00020\u0005\u0012\u0004\u0012\u00020\u00050\b0\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R#\u0010\t\u001a\u0014\u0012\u0010\u0012\u000e\u0012\u0004\u0012\u00020\u0005\u0012\u0004\u0012\u00020\u00050\b0\u0007¢\u0006\b\n\u0000\u001a\u0004\b\n\u0010\u000b¨\u0006\u000f"}, d2 = {"Lcom/example/yada/LudoMatch$Companion;", "", "<init>", "()V", "FINISH", "", "quadrant", "", "Lkotlin/Pair;", "TRACK", "getTRACK", "()Ljava/util/List;", "safe", "", "index", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    public static final class Companion {
        public /* synthetic */ Companion(DefaultConstructorMarker defaultConstructorMarker) {
            this();
        }

        private Companion() {
        }

        public final List<Pair<Integer, Integer>> getTRACK() {
            return LudoMatch.TRACK;
        }

        public final boolean safe(int index) {
            return index % 13 == 0 || index % 13 == 8;
        }
    }

    /* JADX WARN: Type inference failed for: r2v4, types: [T, java.util.List] */
    /* JADX WARN: Type inference failed for: r7v1, types: [T, java.util.List<kotlin.Pair<java.lang.Integer, java.lang.Integer>>] */
    static {
        int i = 0;
        int i2 = 10;
        List listCreateListBuilder = CollectionsKt.createListBuilder();
        Ref.ObjectRef objectRef = new Ref.ObjectRef();
        objectRef.element = quadrant;
        for (int i3 = 4; i < i3; i3 = 4) {
            listCreateListBuilder.addAll((Collection) objectRef.element);
            Iterable<Pair> iterable = (Iterable) objectRef.element;
            Collection arrayList = new ArrayList(CollectionsKt.collectionSizeOrDefault(iterable, i2));
            for (Pair pair : iterable) {
                arrayList.add(TuplesKt.to(Integer.valueOf(((Number) pair.component2()).intValue()), Integer.valueOf(14 - ((Number) pair.component1()).intValue())));
            }
            objectRef.element = (List) arrayList;
            i++;
            i2 = 10;
        }
        TRACK = CollectionsKt.build(listCreateListBuilder);
    }
}
