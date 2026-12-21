package androidx.core.view.inputmethod;

import android.os.Build;
import android.os.PersistableBundle;
import android.view.inputmethod.TextAttribute;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/* JADX INFO: loaded from: classes.dex */
public final class TextAttributeCompat {
    private final TextAttributeCompatImpl mImpl;

    private interface TextAttributeCompatImpl {
        PersistableBundle getExtras();

        Object getTextAttribute();

        List<String> getTextConversionSuggestions();

        boolean isTextSuggestionSelected();
    }

    private static final class TextAttributeCompatBaseImpl implements TextAttributeCompatImpl {
        private final PersistableBundle mExtras;
        private final List<String> mTextConversionSuggestions;
        private final boolean mTextSuggestionSelected;

        TextAttributeCompatBaseImpl(List<String> textConversionSuggestions, PersistableBundle extras, boolean textSuggestionSelected) {
            this.mTextConversionSuggestions = Collections.unmodifiableList(textConversionSuggestions);
            this.mExtras = extras;
            this.mTextSuggestionSelected = textSuggestionSelected;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public List<String> getTextConversionSuggestions() {
            return this.mTextConversionSuggestions;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public boolean isTextSuggestionSelected() {
            return this.mTextSuggestionSelected;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public PersistableBundle getExtras() {
            return this.mExtras;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public Object getTextAttribute() {
            return null;
        }
    }

    private static final class TextAttributeCompatApi33Impl implements TextAttributeCompatImpl {
        final TextAttribute mObject;
        private final boolean mTextSuggestionSelected;

        TextAttributeCompatApi33Impl(Object textAttribute) {
            this.mObject = (TextAttribute) textAttribute;
            this.mTextSuggestionSelected = false;
        }

        TextAttributeCompatApi33Impl(List<String> textConversionSuggestions, PersistableBundle extras, boolean textSuggestionSelected) {
            this.mObject = new TextAttribute.Builder().setTextConversionSuggestions(textConversionSuggestions).setExtras(extras).build();
            this.mTextSuggestionSelected = textSuggestionSelected;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public List<String> getTextConversionSuggestions() {
            return this.mObject.getTextConversionSuggestions();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public boolean isTextSuggestionSelected() {
            return this.mTextSuggestionSelected;
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public PersistableBundle getExtras() {
            return this.mObject.getExtras();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public Object getTextAttribute() {
            return this.mObject;
        }
    }

    private static final class TextAttributeCompatApi37Impl implements TextAttributeCompatImpl {
        final TextAttribute mObject;

        TextAttributeCompatApi37Impl(Object textAttribute) {
            this.mObject = (TextAttribute) textAttribute;
        }

        TextAttributeCompatApi37Impl(List<String> textConversionSuggestions, PersistableBundle extras, boolean textSuggestionSelected) {
            this.mObject = new TextAttribute.Builder().setTextConversionSuggestions(textConversionSuggestions).setExtras(extras).setTextSuggestionSelected(textSuggestionSelected).build();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public List<String> getTextConversionSuggestions() {
            return this.mObject.getTextConversionSuggestions();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public boolean isTextSuggestionSelected() {
            return this.mObject.isTextSuggestionSelected();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public PersistableBundle getExtras() {
            return this.mObject.getExtras();
        }

        @Override // androidx.core.view.inputmethod.TextAttributeCompat.TextAttributeCompatImpl
        public Object getTextAttribute() {
            return this.mObject;
        }
    }

    private TextAttributeCompat(List<String> textConversionSuggestions, PersistableBundle extras, boolean textSuggestionSelected) {
        if (Build.VERSION.SDK_INT >= 37) {
            this.mImpl = new TextAttributeCompatApi37Impl(textConversionSuggestions, extras, textSuggestionSelected);
        } else if (Build.VERSION.SDK_INT >= 33) {
            this.mImpl = new TextAttributeCompatApi33Impl(textConversionSuggestions, extras, textSuggestionSelected);
        } else {
            this.mImpl = new TextAttributeCompatBaseImpl(textConversionSuggestions, extras, textSuggestionSelected);
        }
    }

    private TextAttributeCompat(TextAttributeCompatImpl impl) {
        this.mImpl = impl;
    }

    public List<String> getTextConversionSuggestions() {
        return this.mImpl.getTextConversionSuggestions();
    }

    public boolean isTextSuggestionSelected() {
        return this.mImpl.isTextSuggestionSelected();
    }

    public PersistableBundle getExtras() {
        return this.mImpl.getExtras();
    }

    public static TextAttributeCompat wrap(Object textAttribute) {
        if (textAttribute == null) {
            return null;
        }
        if (Build.VERSION.SDK_INT >= 37) {
            return new TextAttributeCompat(new TextAttributeCompatApi37Impl(textAttribute));
        }
        if (Build.VERSION.SDK_INT < 33) {
            return null;
        }
        return new TextAttributeCompat(new TextAttributeCompatApi33Impl(textAttribute));
    }

    public Object unwrap() {
        return this.mImpl.getTextAttribute();
    }

    public static final class Builder {
        private List<String> mTextConversionSuggestions = new ArrayList();
        private PersistableBundle mExtras = new PersistableBundle();
        private boolean mTextSuggestionSelected = false;

        public Builder setTextConversionSuggestions(List<String> textConversionSuggestions) {
            this.mTextConversionSuggestions = textConversionSuggestions;
            return this;
        }

        public Builder setTextSuggestionSelected(boolean textSuggestionSelected) {
            this.mTextSuggestionSelected = textSuggestionSelected;
            return this;
        }

        public Builder setExtras(PersistableBundle extras) {
            this.mExtras = extras;
            return this;
        }

        public TextAttributeCompat build() {
            return new TextAttributeCompat(this.mTextConversionSuggestions, this.mExtras, this.mTextSuggestionSelected);
        }
    }
}
