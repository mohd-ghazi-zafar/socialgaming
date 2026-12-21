package androidx.core.graphics;

import android.graphics.Path;
import androidx.constraintlayout.widget.ConstraintLayout;
import java.util.Collection;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: Path.kt */
/* JADX INFO: loaded from: classes.dex */
@Metadata(d1 = {"\u0000\u0018\n\u0000\n\u0002\u0010\u001c\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0007\n\u0002\b\u0007\u001a\u001c\u0010\u0000\u001a\b\u0012\u0004\u0012\u00020\u00020\u0001*\u00020\u00032\b\b\u0002\u0010\u0004\u001a\u00020\u0005H\u0007\u001a\u0015\u0010\u0006\u001a\u00020\u0003*\u00020\u00032\u0006\u0010\u0007\u001a\u00020\u0003H\u0086\n\u001a\u0015\u0010\b\u001a\u00020\u0003*\u00020\u00032\u0006\u0010\u0007\u001a\u00020\u0003H\u0086\n\u001a\u0015\u0010\t\u001a\u00020\u0003*\u00020\u00032\u0006\u0010\u0007\u001a\u00020\u0003H\u0086\f\u001a\u0015\u0010\n\u001a\u00020\u0003*\u00020\u00032\u0006\u0010\u0007\u001a\u00020\u0003H\u0086\f\u001a\u0015\u0010\u000b\u001a\u00020\u0003*\u00020\u00032\u0006\u0010\u0007\u001a\u00020\u0003H\u0086\f¨\u0006\f"}, d2 = {"flatten", "", "Landroidx/core/graphics/PathSegment;", "Landroid/graphics/Path;", "error", "", "plus", "p", "minus", "or", "and", "xor", "core"}, k = 2, mv = {2, 1, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class PathKt {
    public static final Iterable<PathSegment> flatten(Path $this$flatten, float error) {
        Intrinsics.checkNotNullParameter($this$flatten, "<this>");
        Collection<PathSegment> collectionFlatten = PathUtils.flatten($this$flatten, error);
        Intrinsics.checkNotNullExpressionValue(collectionFlatten, "flatten(...)");
        return collectionFlatten;
    }

    public static /* synthetic */ Iterable flatten$default(Path path, float f, int i, Object obj) {
        if ((i & 1) != 0) {
            f = 0.5f;
        }
        return flatten(path, f);
    }

    public static final Path plus(Path $this$plus, Path p) {
        Intrinsics.checkNotNullParameter($this$plus, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        Path $this$plus_u24lambda_u240 = new Path($this$plus);
        $this$plus_u24lambda_u240.op(p, Path.Op.UNION);
        return $this$plus_u24lambda_u240;
    }

    public static final Path minus(Path $this$minus, Path p) {
        Intrinsics.checkNotNullParameter($this$minus, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        Path $this$minus_u24lambda_u240 = new Path($this$minus);
        $this$minus_u24lambda_u240.op(p, Path.Op.DIFFERENCE);
        return $this$minus_u24lambda_u240;
    }

    public static final Path or(Path $this$or, Path p) {
        Intrinsics.checkNotNullParameter($this$or, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        Path $this$plus_u24lambda_u240$iv = new Path($this$or);
        $this$plus_u24lambda_u240$iv.op(p, Path.Op.UNION);
        return $this$plus_u24lambda_u240$iv;
    }

    public static final Path and(Path $this$and, Path p) {
        Intrinsics.checkNotNullParameter($this$and, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        Path $this$and_u24lambda_u240 = new Path();
        $this$and_u24lambda_u240.op($this$and, p, Path.Op.INTERSECT);
        return $this$and_u24lambda_u240;
    }

    public static final Path xor(Path $this$xor, Path p) {
        Intrinsics.checkNotNullParameter($this$xor, "<this>");
        Intrinsics.checkNotNullParameter(p, "p");
        Path $this$xor_u24lambda_u240 = new Path($this$xor);
        $this$xor_u24lambda_u240.op(p, Path.Op.XOR);
        return $this$xor_u24lambda_u240;
    }
}
