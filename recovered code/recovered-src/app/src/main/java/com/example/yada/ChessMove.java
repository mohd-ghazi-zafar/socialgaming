package com.example.yada;

import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import java.io.Serializable;
import kotlin.Metadata;
import kotlin.jvm.internal.DefaultConstructorMarker;

/* JADX INFO: compiled from: ChessMatch.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000&\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0002\b\r\n\u0002\u0010\u000b\n\u0000\n\u0002\u0010\u0000\n\u0002\b\u0002\n\u0002\u0010\u000e\n\u0000\b\u0080\b\u0018\u00002\u00020\u0001B!\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0003\u0012\b\b\u0002\u0010\u0005\u001a\u00020\u0003¢\u0006\u0004\b\u0006\u0010\u0007J\t\u0010\f\u001a\u00020\u0003HÆ\u0003J\t\u0010\r\u001a\u00020\u0003HÆ\u0003J\t\u0010\u000e\u001a\u00020\u0003HÆ\u0003J'\u0010\u000f\u001a\u00020\u00002\b\b\u0002\u0010\u0002\u001a\u00020\u00032\b\b\u0002\u0010\u0004\u001a\u00020\u00032\b\b\u0002\u0010\u0005\u001a\u00020\u0003HÆ\u0001J\u0013\u0010\u0010\u001a\u00020\u00112\b\u0010\u0012\u001a\u0004\u0018\u00010\u0013HÖ\u0003J\t\u0010\u0014\u001a\u00020\u0003HÖ\u0001J\t\u0010\u0015\u001a\u00020\u0016HÖ\u0001R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\b\u0010\tR\u0011\u0010\u0004\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\n\u0010\tR\u0011\u0010\u0005\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\u000b\u0010\t¨\u0006\u0017"}, d2 = {"Lcom/example/yada/ChessMove;", "Ljava/io/Serializable;", TypedValues.TransitionType.S_FROM, "", TypedValues.TransitionType.S_TO, "promotion", "<init>", "(III)V", "getFrom", "()I", "getTo", "getPromotion", "component1", "component2", "component3", "copy", "equals", "", "other", "", "hashCode", "toString", "", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final /* data */ class ChessMove implements Serializable {
    private final int from;
    private final int promotion;
    private final int to;

    public static /* synthetic */ ChessMove copy$default(ChessMove chessMove, int i, int i2, int i3, int i4, Object obj) {
        if ((i4 & 1) != 0) {
            i = chessMove.from;
        }
        if ((i4 & 2) != 0) {
            i2 = chessMove.to;
        }
        if ((i4 & 4) != 0) {
            i3 = chessMove.promotion;
        }
        return chessMove.copy(i, i2, i3);
    }

    /* JADX INFO: renamed from: component1, reason: from getter */
    public final int getFrom() {
        return this.from;
    }

    /* JADX INFO: renamed from: component2, reason: from getter */
    public final int getTo() {
        return this.to;
    }

    /* JADX INFO: renamed from: component3, reason: from getter */
    public final int getPromotion() {
        return this.promotion;
    }

    public final ChessMove copy(int from, int to, int promotion) {
        return new ChessMove(from, to, promotion);
    }

    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof ChessMove)) {
            return false;
        }
        ChessMove chessMove = (ChessMove) other;
        return this.from == chessMove.from && this.to == chessMove.to && this.promotion == chessMove.promotion;
    }

    public int hashCode() {
        return (((Integer.hashCode(this.from) * 31) + Integer.hashCode(this.to)) * 31) + Integer.hashCode(this.promotion);
    }

    public String toString() {
        return "ChessMove(from=" + this.from + ", to=" + this.to + ", promotion=" + this.promotion + ")";
    }

    public ChessMove(int from, int to, int promotion) {
        this.from = from;
        this.to = to;
        this.promotion = promotion;
    }

    public /* synthetic */ ChessMove(int i, int i2, int i3, int i4, DefaultConstructorMarker defaultConstructorMarker) {
        this(i, i2, (i4 & 4) != 0 ? 0 : i3);
    }

    public final int getFrom() {
        return this.from;
    }

    public final int getPromotion() {
        return this.promotion;
    }

    public final int getTo() {
        return this.to;
    }
}
