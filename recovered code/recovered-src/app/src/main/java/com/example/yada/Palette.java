package com.example.yada;

import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;

/* JADX INFO: compiled from: YadaUi.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000\u0014\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\n\u0002\u0010\b\n\u0002\b\u0019\bÀ\u0002\u0018\u00002\u00020\u0001B\t\b\u0002¢\u0006\u0004\b\u0002\u0010\u0003R\u0014\u0010\u0004\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0006\u0010\u0007R\u0014\u0010\b\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\t\u0010\u0007R\u0014\u0010\n\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u000b\u0010\u0007R\u0014\u0010\f\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\r\u0010\u0007R\u0014\u0010\u000e\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u000f\u0010\u0007R\u0014\u0010\u0010\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0011\u0010\u0007R\u0014\u0010\u0012\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0013\u0010\u0007R\u0014\u0010\u0014\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0015\u0010\u0007R\u0014\u0010\u0016\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0017\u0010\u0007R\u0014\u0010\u0018\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u0019\u0010\u0007R\u0014\u0010\u001a\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u001b\u0010\u0007R\u0014\u0010\u001c\u001a\u00020\u0005X\u0086D¢\u0006\b\n\u0000\u001a\u0004\b\u001d\u0010\u0007¨\u0006\u001e"}, d2 = {"Lcom/example/yada/Palette;", "", "<init>", "()V", "background", "", "getBackground", "()I", "surface", "getSurface", "raised", "getRaised", "outline", "getOutline", "goldOutline", "getGoldOutline", "gold", "getGold", "lightGold", "getLightGold", "text", "getText", "secondary", "getSecondary", "muted", "getMuted", "ink", "getInk", "green", "getGreen", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class Palette {
    public static final Palette INSTANCE = new Palette();
    private static final int background = -15987958;
    private static final int surface = -15330544;
    private static final int raised = -14804974;
    private static final int outline = -13293282;
    private static final int goldOutline = -8890830;
    private static final int gold = -1457026;
    private static final int lightGold = -9069;
    private static final int text = -331554;
    private static final int secondary = -3888244;
    private static final int muted = -5662072;
    private static final int ink = -14346487;
    private static final int green = -6567247;

    private Palette() {
    }

    public final int getBackground() {
        return background;
    }

    public final int getSurface() {
        return surface;
    }

    public final int getRaised() {
        return raised;
    }

    public final int getOutline() {
        return outline;
    }

    public final int getGoldOutline() {
        return goldOutline;
    }

    public final int getGold() {
        return gold;
    }

    public final int getLightGold() {
        return lightGold;
    }

    public final int getText() {
        return text;
    }

    public final int getSecondary() {
        return secondary;
    }

    public final int getMuted() {
        return muted;
    }

    public final int getInk() {
        return ink;
    }

    public final int getGreen() {
        return green;
    }
}
