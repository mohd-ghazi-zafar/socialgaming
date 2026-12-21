package com.example.yada;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Typeface;
import android.view.View;
import androidx.constraintlayout.widget.ConstraintLayout;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import kotlin.Metadata;
import kotlin.Pair;
import kotlin.TuplesKt;
import kotlin.Unit;
import kotlin.collections.ArraysKt;
import kotlin.collections.CollectionsKt;
import kotlin.collections.IntIterator;
import kotlin.jvm.functions.Function0;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: BoardViews.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000H\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010 \n\u0002\u0010\b\n\u0000\n\u0002\u0010\u0015\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0004\b\u0000\u0018\u00002\u00020\u0001B\u0017\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005¢\u0006\u0004\b\u0006\u0010\u0007J\u001c\u0010\u0010\u001a\u00020\u00112\u0006\u0010\u0012\u001a\u00020\f2\f\u0010\u0013\u001a\b\u0012\u0004\u0012\u00020\u00110\u0014J\u0010\u0010\u0015\u001a\u00020\u00112\u0006\u0010\u0016\u001a\u00020\u0017H\u0014J \u0010\u0018\u001a\u00020\u00112\u0006\u0010\u0016\u001a\u00020\u00172\u0006\u0010\u0019\u001a\u00020\f2\u0006\u0010\u001a\u001a\u00020\fH\u0002R\u000e\u0010\u0004\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\b\u001a\u00020\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u0014\u0010\n\u001a\b\u0012\u0004\u0012\u00020\f0\u000bX\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\r\u001a\u00020\u000eX\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u000f\u001a\u00020\u000eX\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u001b"}, d2 = {"Lcom/example/yada/LudoField;", "Lcom/example/yada/SquareField;", "context", "Landroid/content/Context;", "match", "Lcom/example/yada/LudoMatch;", "<init>", "(Landroid/content/Context;Lcom/example/yada/LudoMatch;)V", "paint", "Landroid/graphics/Paint;", "activePieces", "", "", "home", "", "pathTints", "addTokenAction", "", "index", "action", "Lkotlin/Function0;", "onDraw", "canvas", "Landroid/graphics/Canvas;", "gridCell", "row", "col", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class LudoField extends SquareField {
    private final List<Integer> activePieces;
    private final int[] home;
    private final LudoMatch match;
    private final Paint paint;
    private final int[] pathTints;

    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
    public LudoField(Context context, LudoMatch match) {
        super(context, 15, 0.28f);
        Intrinsics.checkNotNullParameter(context, "context");
        Intrinsics.checkNotNullParameter(match, "match");
        this.match = match;
        this.paint = new Paint(1);
        this.activePieces = this.match.positionsToMove();
        this.home = new int[]{-10139361, -11458265, -15513544, -14666166};
        this.pathTints = new int[]{-4288181, -7714489, -12544647, -12163196};
    }

    public final void addTokenAction(int index, final Function0<Unit> action) {
        Intrinsics.checkNotNullParameter(action, "action");
        Pair<Integer, Integer> pairCell = this.match.cell(this.match.getCurrent(), index);
        int row = pairCell.component1().intValue();
        int column = pairCell.component2().intValue();
        View view = new View(getContext());
        view.setContentDescription("حرّك القطعة " + (index + 1));
        view.setFocusable(true);
        view.setOnClickListener(new View.OnClickListener() { // from class: com.example.yada.LudoField$$ExternalSyntheticLambda0
            @Override // android.view.View.OnClickListener
            public final void onClick(View view2) {
                action.invoke();
            }
        });
        addCell(view, row, column);
    }

    /* JADX WARN: Code duplicated, block: B:102:0x047d  */
    /* JADX WARN: Code duplicated, block: B:103:0x0485  */
    /* JADX WARN: Code duplicated, block: B:108:0x048f  */
    /* JADX WARN: Code duplicated, block: B:110:0x0493  */
    /* JADX WARN: Code duplicated, block: B:118:0x04a3  */
    /* JADX WARN: Code duplicated, block: B:119:0x04a7  */
    /* JADX WARN: Code duplicated, block: B:123:0x04b0  */
    /* JADX WARN: Code duplicated, block: B:125:0x04b8  */
    /* JADX WARN: Code duplicated, block: B:126:0x04bc  */
    /* JADX WARN: Code duplicated, block: B:130:0x051b  */
    /* JADX WARN: Code duplicated, block: B:131:0x051f  */
    /* JADX WARN: Code duplicated, block: B:134:0x0535  */
    /* JADX WARN: Code duplicated, block: B:135:0x053a  */
    /* JADX WARN: Code duplicated, block: B:155:0x0460 A[SYNTHETIC] */
    /* JADX WARN: Code duplicated, block: B:156:0x0458 A[SYNTHETIC] */
    /* JADX WARN: Code duplicated, block: B:86:0x0432  */
    /* JADX WARN: Code duplicated, block: B:89:0x043c  */
    /* JADX WARN: Code duplicated, block: B:92:0x045b A[LOOP:9: B:87:0x0436->B:92:0x045b, LOOP_END] */
    /* JADX WARN: Code duplicated, block: B:96:0x046a A[DONT_INVERT] */
    /* JADX WARN: Code duplicated, block: B:97:0x046c  */
    /* JADX WARN: Code duplicated, block: B:98:0x0470  */
    /* JADX WARN: Code duplicated, block: B:99:0x0474  */
    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        int player;
        Iterator it;
        int player2;
        Iterable indices;
        Iterator it2;
        int i;
        int i2;
        Iterable iterable;
        float f;
        float x;
        float y;
        int i3;
        float size;
        float f2;
        int i4;
        int iIntValue;
        float f3;
        int player3;
        Object arrayList;
        int i5;
        Canvas canvas2 = canvas;
        Intrinsics.checkNotNullParameter(canvas2, "canvas");
        super.onDraw(canvas);
        this.paint.setColor(Palette.INSTANCE.getRaised());
        canvas2.drawRoundRect(0.0f, 0.0f, getWidth(), getHeight(), 24.0f, 24.0f, this.paint);
        int i6 = 0;
        int i7 = 1;
        float cell = SquareField.unit$default(this, 0, 1, null);
        canvas2.save();
        canvas2.translate(SquareField.origin$default(this, 0, 1, null), SquareField.origin$default(this, 0, 1, null));
        canvas2.scale(cell, cell);
        char c = 2;
        char c2 = 3;
        Pair[] startingAreas = {TuplesKt.to(0, 0), TuplesKt.to(0, 9), TuplesKt.to(9, 9), TuplesKt.to(9, 0)};
        int length = startingAreas.length;
        int i8 = 0;
        while (i8 < length) {
            int index = i8;
            Pair corner = startingAreas[i8];
            int row = ((Number) corner.component1()).intValue();
            int column = ((Number) corner.component2()).intValue();
            this.paint.setColor(this.home[index]);
            int i9 = i6;
            char c3 = c2;
            Pair[] startingAreas2 = startingAreas;
            int i10 = length;
            int i11 = i8;
            int column2 = i7;
            canvas2.drawRoundRect(column + 0.05f, row + 0.05f, column + 5.95f, row + 5.95f, 0.32f, 0.32f, this.paint);
            this.paint.setColor(index % 2 == 0 ? -15394795 : -15395562);
            canvas2 = canvas;
            canvas2.drawRoundRect(column + 0.65f, row + 0.65f, column + 5.35f, row + 5.35f, 0.26f, 0.26f, this.paint);
            this.paint.setColor(this.pathTints[index]);
            Float[] fArr = new Float[2];
            float f4 = 1.5f;
            fArr[i9] = Float.valueOf(row + 1.5f);
            fArr[column2] = Float.valueOf(row + 3.5f);
            Iterator it3 = CollectionsKt.listOf((Object[]) fArr).iterator();
            while (it3.hasNext()) {
                float r = ((Number) it3.next()).floatValue();
                Float[] fArr2 = new Float[2];
                fArr2[i9] = Float.valueOf(column + f4);
                fArr2[column2] = Float.valueOf(column + 3.5f);
                Iterator it4 = CollectionsKt.listOf((Object[]) fArr2).iterator();
                while (it4.hasNext()) {
                    float c4 = ((Number) it4.next()).floatValue();
                    canvas2.drawCircle(c4, r, 0.41f, this.paint);
                }
                f4 = 1.5f;
            }
            i8 = i11 + 1;
            i6 = i9;
            startingAreas = startingAreas2;
            c2 = c3;
            length = i10;
            i7 = column2;
        }
        int i12 = i6;
        int i13 = i7;
        char c5 = c2;
        int i14 = 0;
        for (Object obj : LudoMatch.INSTANCE.getTRACK()) {
            int i15 = i14 + 1;
            if (i14 < 0) {
                CollectionsKt.throwIndexOverflow();
            }
            Pair pair = (Pair) obj;
            int iIntValue2 = ((Number) pair.component1()).intValue();
            int iIntValue3 = ((Number) pair.component2()).intValue();
            Paint paint = this.paint;
            switch (i14 % 13) {
                case 0:
                    i5 = this.pathTints[i14 / 13];
                    break;
                case 8:
                    i5 = -5596807;
                    break;
                default:
                    i5 = -2372948;
                    break;
            }
            paint.setColor(i5);
            gridCell(canvas2, iIntValue2, iIntValue3);
            if (LudoMatch.INSTANCE.safe(i14)) {
                this.paint.setColor(i14 % 13 == 0 ? -7007 : -10729680);
                canvas2.drawCircle(iIntValue3 + 0.5f, iIntValue2 + 0.5f, 0.1f, this.paint);
            }
            i14 = i15;
            c = c;
        }
        char c6 = c;
        for (int i16 = 1; i16 < 6; i16++) {
            this.paint.setColor(this.pathTints[i12]);
            gridCell(canvas2, 7, i16);
            this.paint.setColor(this.pathTints[i13]);
            gridCell(canvas2, i16, 7);
            this.paint.setColor(this.pathTints[c6]);
            gridCell(canvas2, 7, 14 - i16);
            this.paint.setColor(this.pathTints[c5]);
            gridCell(canvas2, 14 - i16, 7);
        }
        Pair[] vertices = new Pair[4];
        vertices[i12] = TuplesKt.to(Float.valueOf(6.0f), Float.valueOf(6.0f));
        vertices[i13] = TuplesKt.to(Float.valueOf(9.0f), Float.valueOf(6.0f));
        vertices[c6] = TuplesKt.to(Float.valueOf(9.0f), Float.valueOf(9.0f));
        vertices[c5] = TuplesKt.to(Float.valueOf(6.0f), Float.valueOf(9.0f));
        int length2 = vertices.length;
        for (int index2 = 0; index2 < length2; index2++) {
            Pair a = vertices[index2];
            Pair b = vertices[(index2 + 3) % 4];
            Path wedge = new Path();
            wedge.moveTo(((Number) a.getFirst()).floatValue(), ((Number) a.getSecond()).floatValue());
            wedge.lineTo(((Number) b.getFirst()).floatValue(), ((Number) b.getSecond()).floatValue());
            wedge.lineTo(7.5f, 7.5f);
            wedge.close();
            this.paint.setColor(this.pathTints[index2]);
            canvas2.drawPath(wedge, this.paint);
        }
        int player4 = 0;
        int size2 = this.match.getTokens().size();
        while (player4 < size2) {
            Iterable indices2 = ArraysKt.getIndices(this.match.getTokens().get(player4));
            Map stacked = new LinkedHashMap();
            for (Integer num : indices2) {
                Pair<Integer, Integer> pairCell = this.match.cell(player4, num.intValue());
                Object obj2 = stacked.get(pairCell);
                if (obj2 == null) {
                    arrayList = new ArrayList();
                    stacked.put(pairCell, arrayList);
                } else {
                    arrayList = obj2;
                }
                ((List) arrayList).add(num);
                vertices = vertices;
            }
            Pair[] vertices2 = vertices;
            int tint = player4 == 0 ? BoardViewsKt.tokenGold : BoardViewsKt.tokenGreen;
            Iterator it5 = stacked.entrySet().iterator();
            while (it5.hasNext()) {
                Map.Entry entry = (Map.Entry) it5.next();
                Pair location = (Pair) entry.getKey();
                List pieces = (List) entry.getValue();
                int row2 = ((Number) location.component1()).intValue();
                int col = ((Number) location.component2()).intValue();
                if (player4 != this.match.getCurrent() || this.match.isComputerTurn()) {
                    player = player4;
                    it = it5;
                } else {
                    List list = pieces;
                    if ((list instanceof Collection) && list.isEmpty()) {
                        player = player4;
                        it = it5;
                        player3 = i12;
                    } else {
                        Iterator it6 = list.iterator();
                        while (true) {
                            if (it6.hasNext()) {
                                player = player4;
                                it = it5;
                                if (this.activePieces.contains(Integer.valueOf(((Number) it6.next()).intValue()))) {
                                    player3 = i13;
                                } else {
                                    player4 = player;
                                    it5 = it;
                                }
                            } else {
                                player = player4;
                                it = it5;
                                player3 = i12;
                            }
                        }
                    }
                    if (player3 != 0) {
                        player2 = i13;
                    }
                    indices = ArraysKt.getIndices(this.match.getTokens().get(1 - player));
                    if ((indices instanceof Collection) || !((Collection) indices).isEmpty()) {
                        it2 = indices.iterator();
                        while (true) {
                            if (it2.hasNext()) {
                                i = player2;
                                iterable = indices;
                                if (Intrinsics.areEqual(this.match.cell(1 - player, ((IntIterator) it2).nextInt()), location)) {
                                    i2 = i13;
                                } else {
                                    player2 = i;
                                    indices = iterable;
                                }
                            } else {
                                i = player2;
                                i2 = i12;
                            }
                        }
                    } else {
                        i = player2;
                        i2 = i12;
                    }
                    float f5 = col;
                    if (i2 != 0) {
                        f = 0.5f;
                    } else if (player == 0) {
                        f = 0.28f;
                    } else {
                        f = 0.72f;
                    }
                    x = f5 + f;
                    y = row2 + 0.5f;
                    if (i2 != 0) {
                        size = 0.2f;
                    } else {
                        if (6 <= row2 || row2 >= 9) {
                            i3 = i12;
                        } else {
                            i3 = i13;
                        }
                        if (i3 == 0) {
                            if (((6 <= col || col >= 9) ? i12 : i13) != 0) {
                                size = 0.32f;
                            }
                        }
                        size = 0.36f;
                    }
                    if (i != 0) {
                        this.paint.setColor(-1);
                        if (i2 != 0) {
                            f3 = 0.07f;
                        } else {
                            f3 = 0.12f;
                        }
                        canvas2.drawCircle(x, y, f3 + size, this.paint);
                    }
                    this.paint.setColor(-15331318);
                    canvas2.drawCircle(x, y, size + 0.045f, this.paint);
                    this.paint.setColor(tint);
                    canvas2.drawCircle(x, y, size, this.paint);
                    this.paint.setStyle(Paint.Style.STROKE);
                    this.paint.setStrokeWidth(0.045f);
                    this.paint.setColor(-10402528);
                    canvas2.drawCircle(x, y, size - 0.08f, this.paint);
                    this.paint.setStyle(Paint.Style.FILL);
                    this.paint.setTextAlign(Paint.Align.CENTER);
                    this.paint.setTypeface(Typeface.DEFAULT_BOLD);
                    Paint paint2 = this.paint;
                    if (i2 != 0) {
                        f2 = 0.24f;
                    } else {
                        f2 = 0.4f;
                    }
                    paint2.setTextSize(f2);
                    this.paint.setColor(-14147562);
                    i4 = i13;
                    if (pieces.size() > i4) {
                        iIntValue = pieces.size();
                    } else {
                        iIntValue = ((Number) CollectionsKt.first(pieces)).intValue() + i4;
                    }
                    canvas2.drawText(String.valueOf(iIntValue), x, y - ((this.paint.ascent() + this.paint.descent()) / 2.0f), this.paint);
                    player4 = player;
                    it5 = it;
                    i13 = 1;
                }
                player2 = i12;
                indices = ArraysKt.getIndices(this.match.getTokens().get(1 - player));
                if (indices instanceof Collection) {
                    it2 = indices.iterator();
                    while (true) {
                        if (it2.hasNext()) {
                            i = player2;
                            iterable = indices;
                            if (Intrinsics.areEqual(this.match.cell(1 - player, ((IntIterator) it2).nextInt()), location)) {
                                i2 = i13;
                            } else {
                                player2 = i;
                                indices = iterable;
                            }
                        } else {
                            i = player2;
                            i2 = i12;
                        }
                    }
                } else {
                    it2 = indices.iterator();
                    while (true) {
                        if (it2.hasNext()) {
                            i = player2;
                            iterable = indices;
                            if (Intrinsics.areEqual(this.match.cell(1 - player, ((IntIterator) it2).nextInt()), location)) {
                                i2 = i13;
                            } else {
                                player2 = i;
                                indices = iterable;
                            }
                        } else {
                            i = player2;
                            i2 = i12;
                        }
                    }
                }
                float f6 = col;
                if (i2 != 0) {
                    f = 0.5f;
                } else if (player == 0) {
                    f = 0.28f;
                } else {
                    f = 0.72f;
                }
                x = f6 + f;
                y = row2 + 0.5f;
                if (i2 != 0) {
                    size = 0.2f;
                } else {
                    if (6 <= row2) {
                        i3 = i12;
                    } else {
                        i3 = i12;
                    }
                    if (i3 == 0) {
                        if (((6 <= col || col >= 9) ? i12 : i13) != 0) {
                            size = 0.32f;
                        }
                    }
                    size = 0.36f;
                }
                if (i != 0) {
                    this.paint.setColor(-1);
                    if (i2 != 0) {
                        f3 = 0.07f;
                    } else {
                        f3 = 0.12f;
                    }
                    canvas2.drawCircle(x, y, f3 + size, this.paint);
                }
                this.paint.setColor(-15331318);
                canvas2.drawCircle(x, y, size + 0.045f, this.paint);
                this.paint.setColor(tint);
                canvas2.drawCircle(x, y, size, this.paint);
                this.paint.setStyle(Paint.Style.STROKE);
                this.paint.setStrokeWidth(0.045f);
                this.paint.setColor(-10402528);
                canvas2.drawCircle(x, y, size - 0.08f, this.paint);
                this.paint.setStyle(Paint.Style.FILL);
                this.paint.setTextAlign(Paint.Align.CENTER);
                this.paint.setTypeface(Typeface.DEFAULT_BOLD);
                Paint paint3 = this.paint;
                if (i2 != 0) {
                    f2 = 0.24f;
                } else {
                    f2 = 0.4f;
                }
                paint3.setTextSize(f2);
                this.paint.setColor(-14147562);
                i4 = i13;
                if (pieces.size() > i4) {
                    iIntValue = pieces.size();
                } else {
                    iIntValue = ((Number) CollectionsKt.first(pieces)).intValue() + i4;
                }
                canvas2.drawText(String.valueOf(iIntValue), x, y - ((this.paint.ascent() + this.paint.descent()) / 2.0f), this.paint);
                player4 = player;
                it5 = it;
                i13 = 1;
            }
            player4++;
            vertices = vertices2;
            i13 = 1;
        }
        canvas2.restore();
    }

    private final void gridCell(Canvas canvas, int row, int col) {
        canvas.drawRect(col + 0.024f, row + 0.024f, col + 0.976f, row + 0.976f, this.paint);
    }
}
