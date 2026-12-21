package com.example.yada;

import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Metadata;
import kotlin.enums.EnumEntries;
import kotlin.enums.EnumEntriesKt;

/* JADX INFO: compiled from: MainActivity.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000\u0018\n\u0002\u0018\u0002\n\u0002\u0010\u0010\n\u0000\n\u0002\u0010\u000e\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u000b\b\u0082\u0081\u0002\u0018\u00002\b\u0012\u0004\u0012\u00020\u00000\u0001B\u0019\b\u0002\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u0012\u0006\u0010\u0004\u001a\u00020\u0005¢\u0006\u0004\b\u0006\u0010\u0007R\u0011\u0010\u0002\u001a\u00020\u0003¢\u0006\b\n\u0000\u001a\u0004\b\b\u0010\tR\u0011\u0010\u0004\u001a\u00020\u0005¢\u0006\b\n\u0000\u001a\u0004\b\n\u0010\u000bj\u0002\b\fj\u0002\b\rj\u0002\b\u000ej\u0002\b\u000f¨\u0006\u0010"}, d2 = {"Lcom/example/yada/Tab;", "", "title", "", "glyph", "Lcom/example/yada/Glyph;", "<init>", "(Ljava/lang/String;ILjava/lang/String;Lcom/example/yada/Glyph;)V", "getTitle", "()Ljava/lang/String;", "getGlyph", "()Lcom/example/yada/Glyph;", "HOME", "GAMES", "TABLES", "PROFILE", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
enum Tab {
    HOME("الرئيسية", Glyph.HOME),
    GAMES("الألعاب", Glyph.GAMES),
    TABLES("الطاولات", Glyph.USERS),
    PROFILE("حسابي", Glyph.USER);

    private final Glyph glyph;
    private final String title;
    private static final /* synthetic */ EnumEntries $ENTRIES = EnumEntriesKt.enumEntries($VALUES);

    public static EnumEntries<Tab> getEntries() {
        return $ENTRIES;
    }

    Tab(String title, Glyph glyph) {
        this.title = title;
        this.glyph = glyph;
    }

    public final Glyph getGlyph() {
        return this.glyph;
    }

    public final String getTitle() {
        return this.title;
    }
}
