package com.example.yada;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;
import android.view.View;
import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: GameScreens.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u00000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\b\u0002\u0018\u00002\u00020\u0001B\u001f\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005\u0012\u0006\u0010\u0006\u001a\u00020\u0007¢\u0006\u0004\b\b\u0010\tJ\u0010\u0010\f\u001a\u00020\r2\u0006\u0010\u000e\u001a\u00020\u000fH\u0014R\u000e\u0010\u0004\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\n\u001a\u00020\u000bX\u0082\u0004¢\u0006\u0002\n\u0000¨\u0006\u0010"}, d2 = {"Lcom/example/yada/DominoTileView;", "Landroid/view/View;", "context", "Landroid/content/Context;", "tile", "Lcom/example/yada/Tile;", "vertical", "", "<init>", "(Landroid/content/Context;Lcom/example/yada/Tile;Z)V", "paint", "Landroid/graphics/Paint;", "onDraw", "", "canvas", "Landroid/graphics/Canvas;", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
final class DominoTileView extends View {
    private final Paint paint;
    private final Tile tile;
    private final boolean vertical;

    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
    public DominoTileView(Context context, Tile tile, boolean vertical) {
        super(context);
        Intrinsics.checkNotNullParameter(context, "context");
        Intrinsics.checkNotNullParameter(tile, "tile");
        this.tile = tile;
        this.vertical = vertical;
        this.paint = new Paint(1);
    }

    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        RectF first;
        RectF second;
        Intrinsics.checkNotNullParameter(canvas, "canvas");
        float w = getWidth();
        float h = getHeight();
        float corner = Math.min(w, h) * 0.18f;
        this.paint.setColor(-10272739);
        canvas.drawRoundRect(0.0f, 0.0f, w, h, corner, corner, this.paint);
        this.paint.setShader(new LinearGradient(0.0f, 0.0f, w, h, new int[]{-7002, -2710185, -1390969}, (float[]) null, Shader.TileMode.CLAMP));
        canvas.drawRoundRect(1.0f, 1.0f, w - 1.0f, h - 4.0f, corner, corner, this.paint);
        this.paint.setShader(null);
        this.paint.setColor(-7447247);
        this.paint.setStrokeWidth(Math.min(w, h) * 0.032f);
        boolean z = this.vertical;
        Paint paint = this.paint;
        if (!z) {
            canvas.drawLine(w / 2.0f, h * 0.13f, w / 2.0f, h * 0.87f, paint);
            first = new RectF(0.0f, 0.0f, w / 2.0f, h);
            second = new RectF(w / 2.0f, 0.0f, w, h);
        } else {
            canvas.drawLine(w * 0.11f, h / 2.0f, w * 0.89f, h / 2.0f, paint);
            RectF first2 = new RectF(0.0f, 0.0f, w, h / 2.0f);
            second = new RectF(0.0f, h / 2.0f, w, h);
            first = first2;
        }
        this.paint.setColor(-14215159);
        float radius = Math.min(w, h) * 0.08f;
        GameScreensKt.drawPips(canvas, this.paint, first, this.tile.getLeft(), radius);
        GameScreensKt.drawPips(canvas, this.paint, second, this.tile.getRight(), radius);
    }
}
