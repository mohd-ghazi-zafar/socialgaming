package androidx.appcompat.widget;

import android.content.Context;
import android.content.ContextWrapper;

/* JADX INFO: loaded from: classes.dex */
@Deprecated
public class TintContextWrapper extends ContextWrapper {
    public static Context wrap(Context context) {
        return context;
    }

    private TintContextWrapper(Context base) {
        super(base);
    }
}
