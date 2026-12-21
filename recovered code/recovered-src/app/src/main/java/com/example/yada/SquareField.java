package com.example.yada;

import android.content.Context;
import android.view.View;
import android.widget.FrameLayout;
import androidx.constraintlayout.core.widgets.analyzer.BasicMeasure;
import androidx.constraintlayout.widget.ConstraintLayout;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import kotlin.Metadata;
import kotlin.Triple;
import kotlin.jvm.internal.Intrinsics;
import kotlin.math.MathKt;

/* JADX INFO: compiled from: BoardViews.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000<\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0000\n\u0002\u0010\u0007\n\u0002\b\u0003\n\u0002\u0010!\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0002\n\u0002\b\u000b\n\u0002\u0010\u000b\n\u0002\b\u0005\b \u0018\u00002\u00020\u0001B\u001f\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005\u0012\u0006\u0010\u0006\u001a\u00020\u0007¢\u0006\u0004\b\b\u0010\tJ \u0010\u000e\u001a\u00020\u000f2\u0006\u0010\u0010\u001a\u00020\r2\u0006\u0010\u0011\u001a\u00020\u00052\u0006\u0010\u0012\u001a\u00020\u0005H\u0004J\u0012\u0010\u0013\u001a\u00020\u00072\b\b\u0002\u0010\u0014\u001a\u00020\u0005H\u0004J\u0012\u0010\u0015\u001a\u00020\u00072\b\b\u0002\u0010\u0014\u001a\u00020\u0005H\u0004J\u0018\u0010\u0016\u001a\u00020\u000f2\u0006\u0010\u0017\u001a\u00020\u00052\u0006\u0010\u0018\u001a\u00020\u0005H\u0014J0\u0010\u0019\u001a\u00020\u000f2\u0006\u0010\u001a\u001a\u00020\u001b2\u0006\u0010\u001c\u001a\u00020\u00052\u0006\u0010\u001d\u001a\u00020\u00052\u0006\u0010\u001e\u001a\u00020\u00052\u0006\u0010\u001f\u001a\u00020\u0005H\u0014R\u000e\u0010\u0004\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R&\u0010\n\u001a\u001a\u0012\u0016\u0012\u0014\u0012\u0004\u0012\u00020\r\u0012\u0004\u0012\u00020\u0005\u0012\u0004\u0012\u00020\u00050\f0\u000bX\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006 "}, d2 = {"Lcom/example/yada/SquareField;", "Landroid/widget/FrameLayout;", "context", "Landroid/content/Context;", "count", "", "framePadding", "", "<init>", "(Landroid/content/Context;IF)V", "positions", "", "Lkotlin/Triple;", "Landroid/view/View;", "addCell", "", "view", "row", "column", "unit", "width", "origin", "onMeasure", "widthMeasureSpec", "heightMeasureSpec", "onLayout", "changed", "", "left", "top", "right", "bottom", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public abstract class SquareField extends FrameLayout {
    private final int count;
    private final float framePadding;
    private final List<Triple<View, Integer, Integer>> positions;

    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
    public SquareField(Context context, int count, float framePadding) {
        super(context);
        Intrinsics.checkNotNullParameter(context, "context");
        this.count = count;
        this.framePadding = framePadding;
        this.positions = new ArrayList();
        setWillNotDraw(false);
    }

    protected final void addCell(View view, int row, int column) {
        Intrinsics.checkNotNullParameter(view, "view");
        this.positions.add(new Triple<>(view, Integer.valueOf(row), Integer.valueOf(column)));
        addView(view);
    }

    public static /* synthetic */ float unit$default(SquareField squareField, int i, int i2, Object obj) {
        if (obj != null) {
            throw new UnsupportedOperationException("Super calls with default arguments not supported in this target, function: unit");
        }
        if ((i2 & 1) != 0) {
            i = squareField.getWidth();
        }
        return squareField.unit(i);
    }

    protected final float unit(int width) {
        return width / (this.count + (2.0f * this.framePadding));
    }

    public static /* synthetic */ float origin$default(SquareField squareField, int i, int i2, Object obj) {
        if (obj != null) {
            throw new UnsupportedOperationException("Super calls with default arguments not supported in this target, function: origin");
        }
        if ((i2 & 1) != 0) {
            i = squareField.getWidth();
        }
        return squareField.origin(i);
    }

    protected final float origin(int width) {
        return this.framePadding * unit(width);
    }

    @Override // android.widget.FrameLayout, android.view.View
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        int edge = View.MeasureSpec.getSize(widthMeasureSpec);
        setMeasuredDimension(edge, edge);
        int cell = View.MeasureSpec.makeMeasureSpec(MathKt.roundToInt(unit(edge)) + 1, BasicMeasure.EXACTLY);
        Iterator it = this.positions.iterator();
        while (it.hasNext()) {
            ((View) ((Triple) it.next()).component1()).measure(cell, cell);
        }
    }

    @Override // android.widget.FrameLayout, android.view.ViewGroup, android.view.View
    protected void onLayout(boolean changed, int left, int top, int right, int bottom) {
        float cell = unit$default(this, 0, 1, null);
        float start = origin$default(this, 0, 1, null);
        for (Triple<View, Integer, Integer> triple : this.positions) {
            View view = triple.component1();
            int row = triple.component2().intValue();
            int column = triple.component3().intValue();
            view.layout(MathKt.roundToInt((column * cell) + start), MathKt.roundToInt((row * cell) + start), MathKt.roundToInt(((column + 1) * cell) + start), MathKt.roundToInt(((row + 1) * cell) + start));
        }
    }
}
