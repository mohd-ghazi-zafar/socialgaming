package com.example.yada;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.view.View;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;
import kotlin.jvm.internal.Intrinsics;

/* JADX INFO: compiled from: BoardViews.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000>\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\b\n\u0002\b\u0003\n\u0002\u0010\u000b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0011\n\u0002\u0010\u000e\n\u0002\b\u0002\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\b\u0002\u0018\u00002\u00020\u0001B/\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005\u0012\u0006\u0010\u0006\u001a\u00020\u0005\u0012\u0006\u0010\u0007\u001a\u00020\u0005\u0012\u0006\u0010\b\u001a\u00020\t¢\u0006\u0004\b\n\u0010\u000bJ\u0010\u0010\u0012\u001a\u00020\u00132\u0006\u0010\u0014\u001a\u00020\u0015H\u0014R\u000e\u0010\u0004\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0007\u001a\u00020\u0005X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\b\u001a\u00020\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\f\u001a\u00020\rX\u0082\u0004¢\u0006\u0002\n\u0000R\u0016\u0010\u000e\u001a\b\u0012\u0004\u0012\u00020\u00100\u000fX\u0082\u0004¢\u0006\u0004\n\u0002\u0010\u0011¨\u0006\u0016"}, d2 = {"Lcom/example/yada/ChessSquare;", "Landroid/view/View;", "context", "Landroid/content/Context;", "piece", "", "index", "tint", TypedValues.AttributesType.S_TARGET, "", "<init>", "(Landroid/content/Context;IIIZ)V", "paint", "Landroid/graphics/Paint;", "symbols", "", "", "[Ljava/lang/String;", "onDraw", "", "canvas", "Landroid/graphics/Canvas;", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
final class ChessSquare extends View {
    private final int index;
    private final Paint paint;
    private final int piece;
    private final String[] symbols;
    private final boolean target;
    private final int tint;

    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
    public ChessSquare(Context context, int piece, int index, int tint, boolean target) {
        super(context);
        Intrinsics.checkNotNullParameter(context, "context");
        this.piece = piece;
        this.index = index;
        this.tint = tint;
        this.target = target;
        this.paint = new Paint(1);
        this.symbols = new String[]{"", "♟︎", "♞", "♝", "♜", "♛", "♚"};
    }

    @Override // android.view.View
    protected void onDraw(Canvas canvas) {
        Intrinsics.checkNotNullParameter(canvas, "canvas");
        float edge = Math.min(getWidth(), getHeight());
        this.paint.setColor(this.tint);
        this.paint.setStyle(Paint.Style.FILL);
        canvas.drawRect(0.0f, 0.0f, getWidth(), getHeight(), this.paint);
        if (this.index % 8 == 0 || this.index >= 56) {
            this.paint.setTextSize(0.19f * edge);
            this.paint.setTypeface(Typeface.DEFAULT_BOLD);
            this.paint.setColor(((this.index / 8) + (this.index % 8)) % 2 == 0 ? -9350851 : -1387092);
            this.paint.setTextAlign(Paint.Align.LEFT);
            if (this.index % 8 == 0) {
                canvas.drawText(String.valueOf(8 - (this.index / 8)), 0.055f * edge, 0.2f * edge, this.paint);
            }
            if (this.index >= 56) {
                canvas.drawText(String.valueOf((char) ((this.index % 8) + 97)), edge * 0.79f, 0.93f * edge, this.paint);
            }
        }
        if (this.piece != 0) {
            this.paint.setTextSize(0.79f * edge);
            this.paint.setTypeface(Typeface.create("serif", 0));
            this.paint.setTextAlign(Paint.Align.CENTER);
            float y = ((getHeight() - this.paint.ascent()) - this.paint.descent()) / 2.0f;
            String glyph = this.symbols[Math.abs(this.piece)];
            this.paint.setStrokeWidth(0.037f * edge);
            this.paint.setStrokeJoin(Paint.Join.ROUND);
            this.paint.setStyle(Paint.Style.STROKE);
            this.paint.setColor(this.piece > 0 ? -11059925 : -2050165);
            canvas.drawText(glyph, getWidth() / 2.0f, y, this.paint);
            this.paint.setStyle(Paint.Style.FILL);
            this.paint.setColor(this.piece > 0 ? -6211 : -13819107);
            canvas.drawText(glyph, getWidth() / 2.0f, y, this.paint);
        }
        if (this.target) {
            this.paint.setColor(this.piece == 0 ? -2008926172 : -1439882218);
            if (this.piece == 0) {
                canvas.drawCircle(getWidth() / 2.0f, getHeight() / 2.0f, 0.13f * edge, this.paint);
                return;
            }
            this.paint.setStrokeWidth(0.067f * edge);
            this.paint.setStyle(Paint.Style.STROKE);
            canvas.drawCircle(getWidth() / 2.0f, getHeight() / 2.0f, 0.445f * edge, this.paint);
            this.paint.setStyle(Paint.Style.FILL);
        }
    }
}
