package com.example.yada;

import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;
import kotlin.enums.EnumEntries;
import kotlin.enums.EnumEntriesKt;
import kotlin.jvm.internal.DefaultConstructorMarker;

/* JADX WARN: Enum visitor error
jadx.core.utils.exceptions.JadxRuntimeException: Init of enum field 'RIGHT' uses external variables
	at jadx.core.dex.visitors.EnumVisitor.createEnumFieldByConstructor(EnumVisitor.java:485)
	at jadx.core.dex.visitors.EnumVisitor.processEnumFieldByField(EnumVisitor.java:399)
	at jadx.core.dex.visitors.EnumVisitor.processEnumFieldByWrappedInsn(EnumVisitor.java:364)
	at jadx.core.dex.visitors.EnumVisitor.extractEnumFieldsFromFilledArray(EnumVisitor.java:349)
	at jadx.core.dex.visitors.EnumVisitor.extractEnumFieldsFromInsn(EnumVisitor.java:284)
	at jadx.core.dex.visitors.EnumVisitor.extractEnumFieldsFromInvoke(EnumVisitor.java:315)
	at jadx.core.dex.visitors.EnumVisitor.extractEnumFieldsFromInsn(EnumVisitor.java:288)
	at jadx.core.dex.visitors.EnumVisitor.convertToEnum(EnumVisitor.java:153)
	at jadx.core.dex.visitors.EnumVisitor.visit(EnumVisitor.java:102)
 */
/* JADX WARN: Failed to restore enum class, 'enum' modifier and super class removed */
/* JADX INFO: compiled from: YadaUi.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000\u0018\n\u0002\u0018\u0002\n\u0002\u0010\u0010\n\u0000\n\u0002\u0010\u000e\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0016\b\u0080\u0081\u0002\u0018\u00002\b\u0012\u0004\u0012\u00020\u00000\u0001B\u001b\b\u0002\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\b\b\u0002\u0010\u0004\u001a\u00020\u0005¢\u0006\u0004\b\u0006\u0010\u0007R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\b\u0010\tR\u0011\u0010\u0004\u001a\u00020\u0005¢\u0006\b\n\u0000\u001a\u0004\b\n\u0010\u000bj\u0002\b\fj\u0002\b\rj\u0002\b\u000ej\u0002\b\u000fj\u0002\b\u0010j\u0002\b\u0011j\u0002\b\u0012j\u0002\b\u0013j\u0002\b\u0014j\u0002\b\u0015j\u0002\b\u0016j\u0002\b\u0017j\u0002\b\u0018j\u0002\b\u0019j\u0002\b\u001a¨\u0006\u001b"}, d2 = {"Lcom/example/yada/Glyph;", "", "path", "", "fill", "", "<init>", "(Ljava/lang/String;ILjava/lang/String;Z)V", "getPath", "()Ljava/lang/String;", "getFill", "()Z", "HOME", "GAMES", "USERS", "USER", "BELL", "ARROW", "LEFT", "RIGHT", "PLAY", "SPARK", "EDIT", "TROPHY", "INFO", "REFRESH", "LOCK", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class Glyph {
    public static final Glyph INFO;
    public static final Glyph RIGHT;
    private final boolean fill;
    private final String path;
    public static final Glyph HOME = new Glyph("HOME", 0, "M3 10L12 3l9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2Z", false, 2, null);
    public static final Glyph GAMES = new Glyph("GAMES", 1, "M7 7h10c2.1 0 3.5 1.6 4 3.7l1 5c.5 2.7-2.4 4.1-4.1 2.4L15.8 16H8.2l-2.1 2.1C4.4 19.8 1.5 18.4 2 15.7l1-5C3.5 8.6 4.9 7 7 7ZM6 11h5M8.5 8.5v5M15.8 11h.05M18.2 13h.05", false, 2, null);
    public static final Glyph USERS = new Glyph("USERS", 2, "M16 21v-2c0-2.2-1.8-4-4-4H6c-2.2 0-4 1.8-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2c0-1.7-1-3.2-2.6-3.8M16 3.3a4 4 0 0 1 0 7.5", false, 2, null);
    public static final Glyph USER = new Glyph("USER", 3, "M5 21v-2c0-2.2 1.8-4 4-4h6c2.2 0 4 1.8 4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", false, 2, null);
    public static final Glyph BELL = new Glyph("BELL", 4, "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12a2 2 0 0 0 4 0", false, 2, null);
    public static final Glyph ARROW = new Glyph("ARROW", 5, "M19 12H5m6-6-6 6 6 6", false, 2, null);
    public static final Glyph LEFT = new Glyph("LEFT", 6, "M15 6l-6 6 6 6", false, 2, null);
    public static final Glyph PLAY = new Glyph("PLAY", 8, "M8 4.5 20 12 8 19.5Z", true);
    public static final Glyph SPARK = new Glyph("SPARK", 9, "M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z", true);
    public static final Glyph EDIT = new Glyph("EDIT", 10, "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z", false, 2, null);
    public static final Glyph TROPHY = new Glyph("TROPHY", 11, "M8 3h8v8a4 4 0 1 1-8 0Zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 3v5m-4 1h8", false, 2, null);
    public static final Glyph REFRESH = new Glyph("REFRESH", 13, "M20 5v5h-5m5 0a8 8 0 1 0 .2 4", false, 2, null);
    public static final Glyph LOCK = new Glyph("LOCK", 14, "M7 10V7a5 5 0 0 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 4v3", false, 2, null);
    private static final /* synthetic */ Glyph[] $VALUES = $values();
    private static final /* synthetic */ EnumEntries $ENTRIES = EnumEntriesKt.enumEntries($VALUES);

    private static final /* synthetic */ Glyph[] $values() {
        return new Glyph[]{HOME, GAMES, USERS, USER, BELL, ARROW, LEFT, RIGHT, PLAY, SPARK, EDIT, TROPHY, INFO, REFRESH, LOCK};
    }

    public static EnumEntries<Glyph> getEntries() {
        return $ENTRIES;
    }

    public static Glyph valueOf(String str) {
        return (Glyph) Enum.valueOf(Glyph.class, str);
    }

    public static Glyph[] values() {
        return (Glyph[]) $VALUES.clone();
    }

    private Glyph(String $enum$name, int $enum$ordinal, String path, boolean fill) {
        super($enum$name, $enum$ordinal);
        this.path = path;
        this.fill = fill;
    }

    /* synthetic */ Glyph(String str, int i, String str2, boolean z, int i2, DefaultConstructorMarker defaultConstructorMarker) {
        this(str, i, str2, (i2 & 2) != 0 ? false : z);
    }

    public final boolean getFill() {
        return this.fill;
    }

    public final String getPath() {
        return this.path;
    }

    static {
        DefaultConstructorMarker defaultConstructorMarker = null;
        RIGHT = new Glyph("RIGHT", 7, "M9 6l6 6-6 6", false, 2, defaultConstructorMarker);
        INFO = new Glyph("INFO", 12, "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm0-11v6m0-10v.1", false, 2, defaultConstructorMarker);
    }
}
