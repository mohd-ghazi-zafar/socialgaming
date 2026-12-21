package androidx.core.graphics;

import android.graphics.Matrix;
import android.graphics.Point;
import android.graphics.PointF;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Region;
import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: Rect.kt */
/* JADX INFO: loaded from: classes.dex */
@Metadata(d1 = {"\u0000:\n\u0000\n\u0002\u0010\b\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u0007\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0006\n\u0002\u0010\u000b\n\u0002\b\u0006\n\u0002\u0018\u0002\n\u0000\u001a\r\u0010\u0000\u001a\u00020\u0001*\u00020\u0002H\u0086\n\u001a\r\u0010\u0003\u001a\u00020\u0001*\u00020\u0002H\u0086\n\u001a\r\u0010\u0004\u001a\u00020\u0001*\u00020\u0002H\u0086\n\u001a\r\u0010\u0005\u001a\u00020\u0001*\u00020\u0002H\u0086\n\u001a\r\u0010\u0000\u001a\u00020\u0006*\u00020\u0007H\u0086\n\u001a\r\u0010\u0003\u001a\u00020\u0006*\u00020\u0007H\u0086\n\u001a\r\u0010\u0004\u001a\u00020\u0006*\u00020\u0007H\u0086\n\u001a\r\u0010\u0005\u001a\u00020\u0006*\u00020\u0007H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\t\u001a\u00020\u0002H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\t\u001a\u00020\u0007H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\n\u001a\u00020\u0001H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\n\u001a\u00020\u0006H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\n\u001a\u00020\u000bH\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\n\u001a\u00020\fH\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u000e*\u00020\u00022\u0006\u0010\t\u001a\u00020\u0002H\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u000e*\u00020\u00072\u0006\u0010\t\u001a\u00020\u0007H\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\n\u001a\u00020\u0001H\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\n\u001a\u00020\u0006H\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\n\u001a\u00020\u000bH\u0086\n\u001a\u0015\u0010\r\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\n\u001a\u00020\fH\u0086\n\u001a\u0015\u0010\u000f\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\u0010\u001a\u00020\u0001H\u0086\n\u001a\u0015\u0010\u000f\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\u0010\u001a\u00020\u0001H\u0086\n\u001a\u0015\u0010\u000f\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\u0010\u001a\u00020\u0006H\u0086\n\u001a\u0015\u0010\u0011\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\t\u001a\u00020\u0002H\u0086\f\u001a\u0015\u0010\u0011\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\t\u001a\u00020\u0007H\u0086\f\u001a\u0015\u0010\u0012\u001a\u00020\u0002*\u00020\u00022\u0006\u0010\t\u001a\u00020\u0002H\u0087\f\u001a\u0015\u0010\u0012\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\t\u001a\u00020\u0007H\u0087\f\u001a\u0015\u0010\u0013\u001a\u00020\u000e*\u00020\u00022\u0006\u0010\t\u001a\u00020\u0002H\u0086\f\u001a\u0015\u0010\u0013\u001a\u00020\u000e*\u00020\u00072\u0006\u0010\t\u001a\u00020\u0007H\u0086\f\u001a\u0015\u0010\u0014\u001a\u00020\u0015*\u00020\u00022\u0006\u0010\u0016\u001a\u00020\u000bH\u0086\n\u001a\u0015\u0010\u0014\u001a\u00020\u0015*\u00020\u00072\u0006\u0010\u0016\u001a\u00020\fH\u0086\n\u001a\r\u0010\u0017\u001a\u00020\u0007*\u00020\u0002H\u0086\b\u001a\r\u0010\u0018\u001a\u00020\u0002*\u00020\u0007H\u0086\b\u001a\r\u0010\u0019\u001a\u00020\u000e*\u00020\u0002H\u0086\b\u001a\r\u0010\u0019\u001a\u00020\u000e*\u00020\u0007H\u0086\b\u001a\u0015\u0010\u001a\u001a\u00020\u0007*\u00020\u00072\u0006\u0010\u001b\u001a\u00020\u001cH\u0086\b¨\u0006\u001d"}, d2 = {"component1", "", "Landroid/graphics/Rect;", "component2", "component3", "component4", "", "Landroid/graphics/RectF;", "plus", "r", "xy", "Landroid/graphics/Point;", "Landroid/graphics/PointF;", "minus", "Landroid/graphics/Region;", "times", "factor", "or", "and", "xor", "contains", "", "p", "toRectF", "toRect", "toRegion", "transform", "m", "Landroid/graphics/Matrix;", "core"}, k = 2, mv = {2, 1, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class RectKt {
    public static final int component1(Rect $this$component1) {
        Intrinsics.checkNotNullParameter($this$component1, "<this>");
        return $this$component1.left;
    }

    public static final int component2(Rect $this$component2) {
        Intrinsics.checkNotNullParameter($this$component2, "<this>");
        return $this$component2.top;
    }

    public static final int component3(Rect $this$component3) {
        Intrinsics.checkNotNullParameter($this$component3, "<this>");
        return $this$component3.right;
    }

    public static final int component4(Rect $this$component4) {
        Intrinsics.checkNotNullParameter($this$component4, "<this>");
        return $this$component4.bottom;
    }

    public static final float component1(RectF $this$component1) {
        Intrinsics.checkNotNullParameter($this$component1, "<this>");
        return $this$component1.left;
    }

    public static final float component2(RectF $this$component2) {
        Intrinsics.checkNotNullParameter($this$component2, "<this>");
        return $this$component2.top;
    }

    public static final float component3(RectF $this$component3) {
        Intrinsics.checkNotNullParameter($this$component3, "<this>");
        return $this$component3.right;
    }

    public static final float component4(RectF $this$component4) {
        Intrinsics.checkNotNullParameter($this$component4, "<this>");
        return $this$component4.bottom;
    }

    public static final Rect plus(Rect $this$plus, Rect r) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Rect $this$plus_u24lambda_u240 = new Rect($this$plus);
        $this$plus_u24lambda_u240.union(r);
        return $this$plus_u24lambda_u240;
    }

    public static final RectF plus(RectF $this$plus, RectF r) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        RectF $this$plus_u24lambda_u241 = new RectF($this$plus);
        $this$plus_u24lambda_u241.union(r);
        return $this$plus_u24lambda_u241;
    }

    public static final Rect plus(Rect $this$plus, int xy) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Rect $this$plus_u24lambda_u242 = new Rect($this$plus);
        $this$plus_u24lambda_u242.offset(xy, xy);
        return $this$plus_u24lambda_u242;
    }

    public static final RectF plus(RectF $this$plus, float xy) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        RectF $this$plus_u24lambda_u243 = new RectF($this$plus);
        $this$plus_u24lambda_u243.offset(xy, xy);
        return $this$plus_u24lambda_u243;
    }

    public static final Rect plus(Rect $this$plus, Point xy) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Intrinsics.checkNotNullParameter(xy, "xy");
        Rect $this$plus_u24lambda_u244 = new Rect($this$plus);
        $this$plus_u24lambda_u244.offset(xy.x, xy.y);
        return $this$plus_u24lambda_u244;
    }

    public static final RectF plus(RectF $this$plus, PointF xy) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Intrinsics.checkNotNullParameter(xy, "xy");
        RectF $this$plus_u24lambda_u245 = new RectF($this$plus);
        $this$plus_u24lambda_u245.offset(xy.x, xy.y);
        return $this$plus_u24lambda_u245;
    }

    public static final Region minus(Rect $this$minus, Rect r) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Region $this$minus_u24lambda_u240 = new Region($this$minus);
        $this$minus_u24lambda_u240.op(r, Region.Op.DIFFERENCE);
        return $this$minus_u24lambda_u240;
    }

    public static final Region minus(RectF $this$minus, RectF r) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Rect r$iv = new Rect();
        $this$minus.roundOut(r$iv);
        Region $this$minus_u24lambda_u241 = new Region(r$iv);
        Rect r$iv2 = new Rect();
        r.roundOut(r$iv2);
        $this$minus_u24lambda_u241.op(r$iv2, Region.Op.DIFFERENCE);
        return $this$minus_u24lambda_u241;
    }

    public static final Rect minus(Rect $this$minus, int xy) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Rect $this$minus_u24lambda_u242 = new Rect($this$minus);
        $this$minus_u24lambda_u242.offset(-xy, -xy);
        return $this$minus_u24lambda_u242;
    }

    public static final RectF minus(RectF $this$minus, float xy) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        RectF $this$minus_u24lambda_u243 = new RectF($this$minus);
        $this$minus_u24lambda_u243.offset(-xy, -xy);
        return $this$minus_u24lambda_u243;
    }

    public static final Rect minus(Rect $this$minus, Point xy) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Intrinsics.checkNotNullParameter(xy, "xy");
        Rect $this$minus_u24lambda_u244 = new Rect($this$minus);
        $this$minus_u24lambda_u244.offset(-xy.x, -xy.y);
        return $this$minus_u24lambda_u244;
    }

    public static final RectF minus(RectF $this$minus, PointF xy) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Intrinsics.checkNotNullParameter(xy, "xy");
        RectF $this$minus_u24lambda_u245 = new RectF($this$minus);
        $this$minus_u24lambda_u245.offset(-xy.x, -xy.y);
        return $this$minus_u24lambda_u245;
    }

    public static final Rect times(Rect $this$times, int factor) {
        Intrinsics.checkNotNullParameter($this$times, "<this>");
        Rect $this$times_u24lambda_u240 = new Rect($this$times);
        $this$times_u24lambda_u240.top *= factor;
        $this$times_u24lambda_u240.left *= factor;
        $this$times_u24lambda_u240.right *= factor;
        $this$times_u24lambda_u240.bottom *= factor;
        return $this$times_u24lambda_u240;
    }

    public static final RectF times(RectF $this$times, int factor) {
        Intrinsics.checkNotNullParameter($this$times, "<this>");
        float factor$iv = factor;
        RectF $this$times_u24lambda_u241$iv = new RectF($this$times);
        $this$times_u24lambda_u241$iv.top *= factor$iv;
        $this$times_u24lambda_u241$iv.left *= factor$iv;
        $this$times_u24lambda_u241$iv.right *= factor$iv;
        $this$times_u24lambda_u241$iv.bottom *= factor$iv;
        return $this$times_u24lambda_u241$iv;
    }

    public static final RectF times(RectF $this$times, float factor) {
        Intrinsics.checkNotNullParameter($this$times, "<this>");
        RectF $this$times_u24lambda_u241 = new RectF($this$times);
        $this$times_u24lambda_u241.top *= factor;
        $this$times_u24lambda_u241.left *= factor;
        $this$times_u24lambda_u241.right *= factor;
        $this$times_u24lambda_u241.bottom *= factor;
        return $this$times_u24lambda_u241;
    }

    public static final Rect or(Rect $this$or, Rect r) {
        Intrinsics.checkNotNullParameter($this$or, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Rect $this$plus_u24lambda_u240$iv = new Rect($this$or);
        $this$plus_u24lambda_u240$iv.union(r);
        return $this$plus_u24lambda_u240$iv;
    }

    public static final RectF or(RectF $this$or, RectF r) {
        Intrinsics.checkNotNullParameter($this$or, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        RectF $this$plus_u24lambda_u241$iv = new RectF($this$or);
        $this$plus_u24lambda_u241$iv.union(r);
        return $this$plus_u24lambda_u241$iv;
    }

    public static final Rect and(Rect $this$and, Rect r) {
        Intrinsics.checkNotNullParameter($this$and, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Rect $this$and_u24lambda_u240 = new Rect($this$and);
        $this$and_u24lambda_u240.intersect(r);
        return $this$and_u24lambda_u240;
    }

    public static final RectF and(RectF $this$and, RectF r) {
        Intrinsics.checkNotNullParameter($this$and, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        RectF $this$and_u24lambda_u241 = new RectF($this$and);
        $this$and_u24lambda_u241.intersect(r);
        return $this$and_u24lambda_u241;
    }

    public static final Region xor(Rect $this$xor, Rect r) {
        Intrinsics.checkNotNullParameter($this$xor, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Region $this$xor_u24lambda_u240 = new Region($this$xor);
        $this$xor_u24lambda_u240.op(r, Region.Op.XOR);
        return $this$xor_u24lambda_u240;
    }

    public static final Region xor(RectF $this$xor, RectF r) {
        Intrinsics.checkNotNullParameter($this$xor, "<this>");
        Intrinsics.checkNotNullParameter(r, "r");
        Rect r$iv = new Rect();
        $this$xor.roundOut(r$iv);
        Region $this$xor_u24lambda_u241 = new Region(r$iv);
        Rect r$iv2 = new Rect();
        r.roundOut(r$iv2);
        $this$xor_u24lambda_u241.op(r$iv2, Region.Op.XOR);
        return $this$xor_u24lambda_u241;
    }

    public static final boolean contains(Rect $this$contains, Point p) {
        Intrinsics.checkNotNullParameter($this$contains, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        return $this$contains.contains(p.x, p.y);
    }

    public static final boolean contains(RectF $this$contains, PointF p) {
        Intrinsics.checkNotNullParameter($this$contains, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        return $this$contains.contains(p.x, p.y);
    }

    public static final RectF toRectF(Rect $this$toRectF) {
        Intrinsics.checkNotNullParameter($this$toRectF, "<this>");
        return new RectF($this$toRectF);
    }

    public static final Rect toRect(RectF $this$toRect) {
        Intrinsics.checkNotNullParameter($this$toRect, "<this>");
        Rect r = new Rect();
        $this$toRect.roundOut(r);
        return r;
    }

    public static final Region toRegion(Rect $this$toRegion) {
        Intrinsics.checkNotNullParameter($this$toRegion, "<this>");
        return new Region($this$toRegion);
    }

    public static final Region toRegion(RectF $this$toRegion) {
        Intrinsics.checkNotNullParameter($this$toRegion, "<this>");
        Rect r$iv = new Rect();
        $this$toRegion.roundOut(r$iv);
        return new Region(r$iv);
    }

    public static final RectF transform(RectF $this$transform, Matrix m) {
        Intrinsics.checkNotNullParameter($this$transform, "<this>");
        Intrinsics.checkNotNullParameter(m, "m");
        m.mapRect($this$transform);
        return $this$transform;
    }
}
