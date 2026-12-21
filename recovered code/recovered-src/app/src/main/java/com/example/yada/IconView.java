package com.example.yada;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.view.View;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.graphics.PathParser;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: YadaUi.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000@\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0000\n\u0002\u0010\u0007\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\b\u0002\u0018\u00002\u00020\u0001B'\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005\u0012\u0006\u0010\u0006\u001a\u00020\u0007\u0012\u0006\u0010\b\u001a\u00020\t¢\u0006\u0004\b\n\u0010\u000bJ\u0010\u0010\u0011\u001a\u00020\u00122\u0006\u0010\u0013\u001a\u00020\u0014H\u0014R\u000e\u0010\b\u001a\u00020\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u0013\u0010\f\u001a\u00070\r¢\u0006\u0002\b\u000eX\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u000f\u001a\u00020\u0010X\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u0015"}, d2 = {"Lcom/example/yada/IconView;", "Landroid/view/View;", "context", "Landroid/content/Context;", "glyph", "Lcom/example/yada/Glyph;", TypedValues.Custom.S_COLOR, "", "size", "", "<init>", "(Landroid/content/Context;Lcom/example/yada/Glyph;IF)V", "path", "Landroid/graphics/Path;", "Lorg/jspecify/annotations/NonNull;", "paint", "Landroid/graphics/Paint;", "onDraw", "", "canvas", "Landroid/graphics/Canvas;", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
final class IconView extends View {
    private final Paint paint;
    private final Path path;
    private final float size;

    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
    public IconView(Context context, Glyph glyph, int color, float size) {
        super(context);
        Intrinsics.checkNotNullParameter(context, "context");
        Intrinsics.checkNotNullParameter(glyph, "glyph");
        this.size = size;
        Path pathCreatePathFromPathData = PathParser.createPathFromPathData(glyph.getPath());
        Intrinsics.checkNotNullExpressionValue(pathCreatePathFromPathData, "createPathFromPathData(...)");
        this.path = pathCreatePathFromPathData;
        Paint paint = new Paint(1);
        paint.setColor(color);
        paint.setStyle(glyph.getFill() ? Paint.Style.FILL : Paint.Style.STROKE);
        paint.setStrokeWidth(1.65f);
        paint.setStrokeJoin(Paint.Join.ROUND);
        paint.setStrokeCap(Paint.Cap.ROUND);
        this.paint = paint;
        setImportantForAccessibility(2);
    }

    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        Intrinsics.checkNotNullParameter(canvas, "canvas");
        float extent = Math.min(this.size, Math.min(getWidth(), getHeight()));
        canvas.save();
        canvas.translate((getWidth() - extent) / 2.0f, (getHeight() - extent) / 2.0f);
        canvas.scale(extent / 24.0f, extent / 24.0f);
        canvas.drawPath(this.path, this.paint);
        canvas.restore();
    }
}
