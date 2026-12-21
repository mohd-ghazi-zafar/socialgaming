package com.example.yada;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import androidx.constraintlayout.widget.ConstraintLayout;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Iterator;
import java.util.List;
import java.util.Set;
import kotlin.Metadata;
import kotlin.Unit;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.functions.Function0;
import kotlin.jvm.functions.Function1;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: BoardViews.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000F\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0000\n\u0002\u0010 \n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\u0010\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\b\u0000\u0018\u00002\u00020\u0001BK\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005\u0012\b\u0010\u0006\u001a\u0004\u0018\u00010\u0007\u0012\f\u0010\b\u001a\b\u0012\u0004\u0012\u00020\n0\t\u0012\u0006\u0010\u000b\u001a\u00020\f\u0012\u0012\u0010\r\u001a\u000e\u0012\u0004\u0012\u00020\u0007\u0012\u0004\u0012\u00020\u000f0\u000e¢\u0006\u0004\b\u0010\u0010\u0011J\u0010\u0010\u0014\u001a\u00020\u000f2\u0006\u0010\u0015\u001a\u00020\u0016H\u0014R\u000e\u0010\u0012\u001a\u00020\u0013X\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u0017"}, d2 = {"Lcom/example/yada/ChessField;", "Lcom/example/yada/SquareField;", "context", "Landroid/content/Context;", "match", "Lcom/example/yada/ChessMatch;", "selected", "", "moves", "", "Lcom/example/yada/ChessMove;", "ui", "Lcom/example/yada/YadaUi;", "tap", "Lkotlin/Function1;", "", "<init>", "(Landroid/content/Context;Lcom/example/yada/ChessMatch;Ljava/lang/Integer;Ljava/util/List;Lcom/example/yada/YadaUi;Lkotlin/jvm/functions/Function1;)V", "paint", "Landroid/graphics/Paint;", "onDraw", "canvas", "Landroid/graphics/Canvas;", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class ChessField extends SquareField {
    private final Paint paint;

    /* JADX WARN: Illegal instructions before constructor call */
    public ChessField(Context context, ChessMatch match, Integer selected, List<ChessMove> moves, YadaUi ui, final Function1<? super Integer, Unit> tap) {
        boolean z;
        int color;
        String description;
        boolean z2;
        Context context2 = context;
        ChessMatch match2 = match;
        Intrinsics.checkNotNullParameter(context2, "context");
        Intrinsics.checkNotNullParameter(match2, "match");
        Intrinsics.checkNotNullParameter(moves, "moves");
        Intrinsics.checkNotNullParameter(ui, "ui");
        Intrinsics.checkNotNullParameter(tap, "tap");
        super(context2, 8, 0.12f);
        boolean z3 = true;
        Paint paint = new Paint(1);
        paint.setColor(Palette.INSTANCE.getGoldOutline());
        this.paint = paint;
        List<ChessMove> list = moves;
        Collection arrayList = new ArrayList(CollectionsKt.collectionSizeOrDefault(list, 10));
        Iterator it = list.iterator();
        while (it.hasNext()) {
            arrayList.add(Integer.valueOf(((ChessMove) it.next()).getTo()));
        }
        Set targets = CollectionsKt.toSet((List) arrayList);
        boolean check = ChessMatch.inCheck$default(match2, 0, 1, null);
        int length = match2.getBoard().length;
        final int index = 0;
        while (index < length) {
            int rank = index / 8;
            int file = index % 8;
            int piece = match2.getBoard()[index];
            ChessMove lastMove = match2.getLastMove();
            if (lastMove != null) {
                z = (index == lastMove.getFrom() || index == lastMove.getTo()) ? z3 : false;
            } else {
                z = false;
            }
            boolean last = z;
            if (selected != null && selected.intValue() == index) {
                color = -5271735;
            } else if (Math.abs(piece) == 6 && match2.getTurn() * piece > 0 && check) {
                color = -5482157;
            } else if (last) {
                color = (rank + file) % 2 == 0 ? -4739469 : -9539515;
            } else {
                color = (rank + file) % 2 == 0 ? -2374499 : -9219779;
            }
            ChessSquare square = new ChessSquare(context2, piece, index, color, targets.contains(Integer.valueOf(index)));
            String coordinate = new StringBuilder().append((char) (file + 97)).append(8 - rank).toString();
            if (piece == 0) {
                description = coordinate;
            } else {
                description = ChessMatch.INSTANCE.pieceName(piece) + (piece > 0 ? " فاتح، " : " داكن، ") + coordinate;
            }
            square.setContentDescription(description);
            if (!match.isComputerTurn() && match.getOutcome() == null) {
                if (match.getTurn() * piece > 0 || targets.contains(Integer.valueOf(index))) {
                    ui.action(square, description, new Function0() { // from class: com.example.yada.ChessField$$ExternalSyntheticLambda0
                        @Override // kotlin.jvm.functions.Function0
                        public final Object invoke() {
                            return ChessField.lambda$4$lambda$3(tap, index);
                        }
                    });
                    z2 = true;
                }
                addCell(square, rank, file);
                index++;
                match2 = match;
                z3 = z2;
                context2 = context;
            }
            if (r3 != 0) {
                z2 = true;
                square.setImportantForAccessibility(1);
            } else {
                z2 = true;
                square.setImportantForAccessibility(2);
            }
            addCell(square, rank, file);
            index++;
            match2 = match;
            z3 = z2;
            context2 = context;
        }
    }

    static final Unit lambda$4$lambda$3(Function1 $tap, int $index) {
        $tap.invoke(Integer.valueOf($index));
        return Unit.INSTANCE;
    }

    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        Intrinsics.checkNotNullParameter(canvas, "canvas");
        canvas.drawRoundRect(0.0f, 0.0f, getWidth(), getHeight(), 9.0f, 9.0f, this.paint);
    }
}
