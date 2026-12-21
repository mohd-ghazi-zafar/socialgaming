package androidx.appcompat.widget;

import android.content.Context;
import android.content.res.ColorStateList;
import android.content.res.Resources;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.fonts.FontVariationAxis;
import android.os.Build;
import android.os.LocaleList;
import android.text.TextUtils;
import android.text.method.PasswordTransformationMethod;
import android.util.AttributeSet;
import android.util.Log;
import android.util.TypedValue;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputConnection;
import android.widget.TextView;
import androidx.appcompat.R;
import androidx.collection.LruCache;
import androidx.core.content.res.ResourcesCompat;
import androidx.core.util.Consumer;
import androidx.core.util.TypedValueCompat;
import androidx.core.view.ViewCompat;
import androidx.core.view.inputmethod.EditorInfoCompat;
import androidx.core.widget.TextViewCompat;
import java.lang.ref.WeakReference;
import java.util.Objects;

/* JADX INFO: loaded from: classes.dex */
class AppCompatTextHelper {
    private static final int MONOSPACE = 3;
    private static final int SANS = 1;
    private static final int SERIF = 2;
    private static final int TEXT_FONT_WEIGHT_UNSPECIFIED = -1;
    private boolean mAsyncFontPending;
    private final AppCompatTextViewAutoSizeHelper mAutoSizeTextHelper;
    private TintInfo mDrawableBottomTint;
    private TintInfo mDrawableEndTint;
    private TintInfo mDrawableLeftTint;
    private TintInfo mDrawableRightTint;
    private TintInfo mDrawableStartTint;
    private TintInfo mDrawableTint;
    private TintInfo mDrawableTopTint;
    private Typeface mFontTypeface;
    private final TextView mView;
    private int mStyle = 0;
    private int mFontWeight = -1;
    private String mFontVariationSettings = null;

    AppCompatTextHelper(TextView view) {
        this.mView = view;
        this.mAutoSizeTextHelper = new AppCompatTextViewAutoSizeHelper(this.mView);
    }

    void loadFromAttributes(AttributeSet attrs, int defStyleAttr) {
        boolean allCaps;
        boolean allCapsSet;
        String localeListString;
        int i;
        int lineHeightUnit;
        Context context = this.mView.getContext();
        AppCompatDrawableManager drawableManager = AppCompatDrawableManager.get();
        TintTypedArray a = TintTypedArray.obtainStyledAttributes(context, attrs, R.styleable.AppCompatTextHelper, defStyleAttr, 0);
        ViewCompat.saveAttributeDataForStyleable(this.mView, this.mView.getContext(), R.styleable.AppCompatTextHelper, attrs, a.getWrappedTypeArray(), defStyleAttr, 0);
        int ap = a.getResourceId(R.styleable.AppCompatTextHelper_android_textAppearance, -1);
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableLeft)) {
            this.mDrawableLeftTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableLeft, 0));
        }
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableTop)) {
            this.mDrawableTopTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableTop, 0));
        }
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableRight)) {
            this.mDrawableRightTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableRight, 0));
        }
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableBottom)) {
            this.mDrawableBottomTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableBottom, 0));
        }
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableStart)) {
            this.mDrawableStartTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableStart, 0));
        }
        if (a.hasValue(R.styleable.AppCompatTextHelper_android_drawableEnd)) {
            this.mDrawableEndTint = createTintInfo(context, drawableManager, a.getResourceId(R.styleable.AppCompatTextHelper_android_drawableEnd, 0));
        }
        a.recycle();
        boolean hasPwdTm = this.mView.getTransformationMethod() instanceof PasswordTransformationMethod;
        boolean allCaps2 = false;
        boolean allCapsSet2 = false;
        String localeListString2 = null;
        if (ap != -1) {
            TintTypedArray a2 = TintTypedArray.obtainStyledAttributes(context, ap, R.styleable.TextAppearance);
            if (!hasPwdTm && a2.hasValue(R.styleable.TextAppearance_textAllCaps)) {
                allCapsSet2 = true;
                allCaps2 = a2.getBoolean(R.styleable.TextAppearance_textAllCaps, false);
            }
            updateTypefaceAndStyle(context, a2);
            if (a2.hasValue(R.styleable.TextAppearance_textLocale)) {
                localeListString2 = a2.getString(R.styleable.TextAppearance_textLocale);
            }
            a2.recycle();
        }
        TintTypedArray a3 = TintTypedArray.obtainStyledAttributes(context, attrs, R.styleable.TextAppearance, defStyleAttr, 0);
        if (!hasPwdTm && a3.hasValue(R.styleable.TextAppearance_textAllCaps)) {
            allCaps = a3.getBoolean(R.styleable.TextAppearance_textAllCaps, false);
            allCapsSet = true;
        } else {
            allCaps = allCaps2;
            allCapsSet = allCapsSet2;
        }
        if (!a3.hasValue(R.styleable.TextAppearance_textLocale)) {
            localeListString = localeListString2;
        } else {
            localeListString = a3.getString(R.styleable.TextAppearance_textLocale);
        }
        if (Build.VERSION.SDK_INT >= 28 && a3.hasValue(R.styleable.TextAppearance_android_textSize) && a3.getDimensionPixelSize(R.styleable.TextAppearance_android_textSize, -1) == 0) {
            this.mView.setTextSize(0, 0.0f);
        }
        updateTypefaceAndStyle(context, a3);
        a3.recycle();
        if (!hasPwdTm && allCapsSet) {
            setAllCaps(allCaps);
        }
        applyFontAndVariationSettings(false);
        if (localeListString != null) {
            Api24Impl.setTextLocales(this.mView, Api24Impl.forLanguageTags(localeListString));
        }
        this.mAutoSizeTextHelper.loadFromAttributes(attrs, defStyleAttr);
        if (ViewUtils.SDK_LEVEL_SUPPORTS_AUTOSIZE && this.mAutoSizeTextHelper.getAutoSizeTextType() != 0) {
            int[] autoSizeTextSizesInPx = this.mAutoSizeTextHelper.getAutoSizeTextAvailableSizes();
            if (autoSizeTextSizesInPx.length > 0) {
                float autoSizeStepGranularity = Api26Impl.getAutoSizeStepGranularity(this.mView);
                TextView textView = this.mView;
                if (autoSizeStepGranularity != -1.0f) {
                    Api26Impl.setAutoSizeTextTypeUniformWithConfiguration(textView, this.mAutoSizeTextHelper.getAutoSizeMinTextSize(), this.mAutoSizeTextHelper.getAutoSizeMaxTextSize(), this.mAutoSizeTextHelper.getAutoSizeStepGranularity(), 0);
                } else {
                    Api26Impl.setAutoSizeTextTypeUniformWithPresetSizes(textView, autoSizeTextSizesInPx, 0);
                }
            }
        }
        TintTypedArray a4 = TintTypedArray.obtainStyledAttributes(context, attrs, R.styleable.AppCompatTextView);
        Drawable drawableLeft = null;
        Drawable drawableBottom = null;
        int drawableLeftId = a4.getResourceId(R.styleable.AppCompatTextView_drawableLeftCompat, -1);
        if (drawableLeftId != -1) {
            drawableLeft = drawableManager.getDrawable(context, drawableLeftId);
        }
        int drawableTopId = a4.getResourceId(R.styleable.AppCompatTextView_drawableTopCompat, -1);
        Drawable drawableTop = drawableTopId != -1 ? drawableManager.getDrawable(context, drawableTopId) : null;
        int drawableRightId = a4.getResourceId(R.styleable.AppCompatTextView_drawableRightCompat, -1);
        Drawable drawableRight = drawableRightId != -1 ? drawableManager.getDrawable(context, drawableRightId) : null;
        int drawableBottomId = a4.getResourceId(R.styleable.AppCompatTextView_drawableBottomCompat, -1);
        if (drawableBottomId != -1) {
            drawableBottom = drawableManager.getDrawable(context, drawableBottomId);
        }
        int drawableStartId = a4.getResourceId(R.styleable.AppCompatTextView_drawableStartCompat, -1);
        Drawable drawableStart = drawableStartId != -1 ? drawableManager.getDrawable(context, drawableStartId) : null;
        int drawableEndId = a4.getResourceId(R.styleable.AppCompatTextView_drawableEndCompat, -1);
        Drawable drawableEnd = drawableEndId != -1 ? drawableManager.getDrawable(context, drawableEndId) : null;
        setCompoundDrawables(drawableLeft, drawableTop, drawableRight, drawableBottom, drawableStart, drawableEnd);
        if (a4.hasValue(R.styleable.AppCompatTextView_drawableTint)) {
            ColorStateList tintList = a4.getColorStateList(R.styleable.AppCompatTextView_drawableTint);
            TextViewCompat.setCompoundDrawableTintList(this.mView, tintList);
        }
        if (a4.hasValue(R.styleable.AppCompatTextView_drawableTintMode)) {
            PorterDuff.Mode tintMode = DrawableUtils.parseTintMode(a4.getInt(R.styleable.AppCompatTextView_drawableTintMode, -1), null);
            TextViewCompat.setCompoundDrawableTintMode(this.mView, tintMode);
        }
        int firstBaselineToTopHeight = a4.getDimensionPixelSize(R.styleable.AppCompatTextView_firstBaselineToTopHeight, -1);
        int lastBaselineToBottomHeight = a4.getDimensionPixelSize(R.styleable.AppCompatTextView_lastBaselineToBottomHeight, -1);
        float lineHeight = -1.0f;
        if (!a4.hasValue(R.styleable.AppCompatTextView_lineHeight)) {
            i = -1;
            lineHeightUnit = -1;
        } else {
            TypedValue peekValue = a4.peekValue(R.styleable.AppCompatTextView_lineHeight);
            if (peekValue != null && peekValue.type == 5) {
                int lineHeightUnit2 = TypedValueCompat.getUnitFromComplexDimension(peekValue.data);
                lineHeight = TypedValue.complexToFloat(peekValue.data);
                lineHeightUnit = lineHeightUnit2;
                i = -1;
            } else {
                i = -1;
                lineHeight = a4.getDimensionPixelSize(R.styleable.AppCompatTextView_lineHeight, -1);
                lineHeightUnit = -1;
            }
        }
        a4.recycle();
        if (firstBaselineToTopHeight != i) {
            TextViewCompat.setFirstBaselineToTopHeight(this.mView, firstBaselineToTopHeight);
        }
        if (lastBaselineToBottomHeight != i) {
            TextViewCompat.setLastBaselineToBottomHeight(this.mView, lastBaselineToBottomHeight);
        }
        if (lineHeight != -1.0f) {
            TextView textView2 = this.mView;
            if (lineHeightUnit == -1) {
                TextViewCompat.setLineHeight(textView2, (int) lineHeight);
            } else {
                TextViewCompat.setLineHeight(textView2, lineHeightUnit, lineHeight);
            }
        }
    }

    private void applyFontAndVariationSettings(boolean forceNullSet) {
        if (this.mFontTypeface != null) {
            int i = this.mFontWeight;
            TextView textView = this.mView;
            if (i == -1) {
                textView.setTypeface(this.mFontTypeface, this.mStyle);
            } else {
                textView.setTypeface(this.mFontTypeface);
            }
        } else if (forceNullSet) {
            this.mView.setTypeface(null);
        }
        if (this.mFontVariationSettings != null && Build.VERSION.SDK_INT >= 26) {
            Api26Impl.setFontVariationSettings(this.mView, this.mFontVariationSettings);
        }
    }

    /* JADX WARN: Can't fix incorrect switch cases order, some code will duplicate */
    private boolean updateTypefaceAndStyle(Context context, TintTypedArray a) {
        int fontFamilyId;
        String fontFamilyName;
        this.mStyle = a.getInt(R.styleable.TextAppearance_android_textStyle, this.mStyle);
        if (Build.VERSION.SDK_INT >= 28) {
            this.mFontWeight = a.getInt(R.styleable.TextAppearance_android_textFontWeight, -1);
            if (this.mFontWeight != -1) {
                this.mStyle = (this.mStyle & 2) | 0;
            }
        }
        if (Build.VERSION.SDK_INT >= 26 && a.hasValue(R.styleable.TextAppearance_fontVariationSettings)) {
            this.mFontVariationSettings = a.getString(R.styleable.TextAppearance_fontVariationSettings);
        }
        if (a.hasValue(R.styleable.TextAppearance_android_fontFamily) || a.hasValue(R.styleable.TextAppearance_fontFamily)) {
            this.mFontTypeface = null;
            if (a.hasValue(R.styleable.TextAppearance_fontFamily)) {
                fontFamilyId = R.styleable.TextAppearance_fontFamily;
            } else {
                fontFamilyId = R.styleable.TextAppearance_android_fontFamily;
            }
            int fontWeight = this.mFontWeight;
            int style = this.mStyle;
            if (!context.isRestricted()) {
                ResourcesCompat.FontCallback replyCallback = makeFontCallback(fontWeight, style);
                try {
                    Typeface typeface = a.getFont(fontFamilyId, this.mStyle, replyCallback);
                    if (typeface != null) {
                        if (Build.VERSION.SDK_INT >= 28 && this.mFontWeight != -1) {
                            this.mFontTypeface = Api28Impl.create(Typeface.create(typeface, 0), this.mFontWeight, (this.mStyle & 2) != 0);
                        } else {
                            this.mFontTypeface = typeface;
                        }
                    }
                    this.mAsyncFontPending = this.mFontTypeface == null;
                } catch (Resources.NotFoundException e) {
                } catch (UnsupportedOperationException e2) {
                }
            }
            if (this.mFontTypeface == null && (fontFamilyName = a.getString(fontFamilyId)) != null) {
                if (Build.VERSION.SDK_INT >= 28 && this.mFontWeight != -1) {
                    this.mFontTypeface = Api28Impl.create(Typeface.create(fontFamilyName, 0), this.mFontWeight, (this.mStyle & 2) != 0);
                } else {
                    this.mFontTypeface = Typeface.create(fontFamilyName, this.mStyle);
                }
            }
            return true;
        }
        if (a.hasValue(R.styleable.TextAppearance_android_typeface)) {
            this.mAsyncFontPending = false;
            int typefaceIndex = a.getInt(R.styleable.TextAppearance_android_typeface, 1);
            switch (typefaceIndex) {
                case 1:
                    this.mFontTypeface = Typeface.SANS_SERIF;
                    return true;
                case 2:
                    this.mFontTypeface = Typeface.SERIF;
                    return true;
                case 3:
                    this.mFontTypeface = Typeface.MONOSPACE;
                    return true;
                default:
                    return true;
            }
        }
        int typefaceIndex2 = Build.VERSION.SDK_INT;
        if (typefaceIndex2 < 28 || this.mFontWeight == -1 || this.mFontTypeface == null) {
            return false;
        }
        this.mFontTypeface = Api28Impl.create(this.mFontTypeface, this.mFontWeight, (this.mStyle & 2) != 0);
        return true;
    }

    private ResourcesCompat.FontCallback makeFontCallback(final int fontWeight, final int style) {
        final WeakReference<TextView> textViewWeak = new WeakReference<>(this.mView);
        return new ResourcesCompat.FontCallback() { // from class: androidx.appcompat.widget.AppCompatTextHelper.1
            @Override // androidx.core.content.res.ResourcesCompat.FontCallback
            /* JADX INFO: renamed from: onFontRetrieved */
            public void m78x46c88379(Typeface typeface) {
                if (Build.VERSION.SDK_INT >= 28 && fontWeight != -1) {
                    typeface = Api28Impl.create(typeface, fontWeight, (style & 2) != 0);
                }
                AppCompatTextHelper.this.onAsyncTypefaceReceived(textViewWeak, typeface);
            }

            @Override // androidx.core.content.res.ResourcesCompat.FontCallback
            /* JADX INFO: renamed from: onFontRetrievalFailed */
            public void m77xb24343b7(int reason) {
            }
        };
    }

    void onAsyncTypefaceReceived(WeakReference<TextView> textViewWeak, final Typeface typeface) {
        if (this.mAsyncFontPending) {
            this.mFontTypeface = typeface;
            final TextView textView = textViewWeak.get();
            if (textView != null) {
                if (textView.isAttachedToWindow()) {
                    final int style = this.mStyle;
                    textView.post(new Runnable() { // from class: androidx.appcompat.widget.AppCompatTextHelper.2
                        @Override // java.lang.Runnable
                        public void run() {
                            AppCompatTextHelper.applyNewTypefacePreservingVariationSettings(textView, typeface, style);
                        }
                    });
                } else {
                    applyNewTypefacePreservingVariationSettings(textView, typeface, this.mStyle);
                }
            }
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static void applyNewTypefacePreservingVariationSettings(TextView textView, Typeface typeface, int style) {
        String fontVariationSettings = null;
        if (Build.VERSION.SDK_INT >= 26) {
            fontVariationSettings = Api26Impl.getFontVariationSettings(textView);
            if (!TextUtils.isEmpty(fontVariationSettings)) {
                Api26Impl.setFontVariationSettings(textView, null);
            }
        }
        textView.setTypeface(typeface, style);
        if (Build.VERSION.SDK_INT >= 26 && !TextUtils.isEmpty(fontVariationSettings)) {
            Api26Impl.setFontVariationSettings(textView, fontVariationSettings);
        }
    }

    void onSetTextAppearance(Context context, int resId) {
        TintTypedArray a = TintTypedArray.obtainStyledAttributes(context, resId, R.styleable.TextAppearance);
        if (a.hasValue(R.styleable.TextAppearance_textAllCaps)) {
            setAllCaps(a.getBoolean(R.styleable.TextAppearance_textAllCaps, false));
        }
        if (a.hasValue(R.styleable.TextAppearance_android_textSize) && a.getDimensionPixelSize(R.styleable.TextAppearance_android_textSize, -1) == 0) {
            this.mView.setTextSize(0, 0.0f);
        }
        boolean containsTypeface = updateTypefaceAndStyle(context, a);
        a.recycle();
        applyFontAndVariationSettings(containsTypeface);
    }

    void setAllCaps(boolean allCaps) {
        this.mView.setAllCaps(allCaps);
    }

    void onSetCompoundDrawables() {
        applyCompoundDrawablesTints();
    }

    void applyCompoundDrawablesTints() {
        if (this.mDrawableLeftTint != null || this.mDrawableTopTint != null || this.mDrawableRightTint != null || this.mDrawableBottomTint != null) {
            Drawable[] compoundDrawables = this.mView.getCompoundDrawables();
            applyCompoundDrawableTint(compoundDrawables[0], this.mDrawableLeftTint);
            applyCompoundDrawableTint(compoundDrawables[1], this.mDrawableTopTint);
            applyCompoundDrawableTint(compoundDrawables[2], this.mDrawableRightTint);
            applyCompoundDrawableTint(compoundDrawables[3], this.mDrawableBottomTint);
        }
        if (this.mDrawableStartTint != null || this.mDrawableEndTint != null) {
            Drawable[] compoundDrawables2 = this.mView.getCompoundDrawablesRelative();
            applyCompoundDrawableTint(compoundDrawables2[0], this.mDrawableStartTint);
            applyCompoundDrawableTint(compoundDrawables2[2], this.mDrawableEndTint);
        }
    }

    private void applyCompoundDrawableTint(Drawable drawable, TintInfo info) {
        if (drawable != null && info != null) {
            AppCompatDrawableManager.tintDrawable(drawable, info, this.mView.getDrawableState());
        }
    }

    private static TintInfo createTintInfo(Context context, AppCompatDrawableManager drawableManager, int drawableId) {
        ColorStateList tintList = drawableManager.getTintList(context, drawableId);
        if (tintList != null) {
            TintInfo tintInfo = new TintInfo();
            tintInfo.mHasTintList = true;
            tintInfo.mTintList = tintList;
            return tintInfo;
        }
        return null;
    }

    void onLayout(boolean changed, int left, int top, int right, int bottom) {
        if (!ViewUtils.SDK_LEVEL_SUPPORTS_AUTOSIZE) {
            autoSizeText();
        }
    }

    void setTextSize(int unit, float size) {
        if (!ViewUtils.SDK_LEVEL_SUPPORTS_AUTOSIZE && !isAutoSizeEnabled()) {
            setTextSizeInternal(unit, size);
        }
    }

    void autoSizeText() {
        this.mAutoSizeTextHelper.autoSizeText();
    }

    boolean isAutoSizeEnabled() {
        return this.mAutoSizeTextHelper.isAutoSizeEnabled();
    }

    private void setTextSizeInternal(int unit, float size) {
        this.mAutoSizeTextHelper.setTextSizeInternal(unit, size);
    }

    void setAutoSizeTextTypeWithDefaults(int autoSizeTextType) {
        this.mAutoSizeTextHelper.setAutoSizeTextTypeWithDefaults(autoSizeTextType);
    }

    void setAutoSizeTextTypeUniformWithConfiguration(int autoSizeMinTextSize, int autoSizeMaxTextSize, int autoSizeStepGranularity, int unit) throws IllegalArgumentException {
        this.mAutoSizeTextHelper.setAutoSizeTextTypeUniformWithConfiguration(autoSizeMinTextSize, autoSizeMaxTextSize, autoSizeStepGranularity, unit);
    }

    void setAutoSizeTextTypeUniformWithPresetSizes(int[] presetSizes, int unit) throws IllegalArgumentException {
        this.mAutoSizeTextHelper.setAutoSizeTextTypeUniformWithPresetSizes(presetSizes, unit);
    }

    int getAutoSizeTextType() {
        return this.mAutoSizeTextHelper.getAutoSizeTextType();
    }

    int getAutoSizeStepGranularity() {
        return this.mAutoSizeTextHelper.getAutoSizeStepGranularity();
    }

    int getAutoSizeMinTextSize() {
        return this.mAutoSizeTextHelper.getAutoSizeMinTextSize();
    }

    int getAutoSizeMaxTextSize() {
        return this.mAutoSizeTextHelper.getAutoSizeMaxTextSize();
    }

    int[] getAutoSizeTextAvailableSizes() {
        return this.mAutoSizeTextHelper.getAutoSizeTextAvailableSizes();
    }

    ColorStateList getCompoundDrawableTintList() {
        if (this.mDrawableTint != null) {
            return this.mDrawableTint.mTintList;
        }
        return null;
    }

    void setCompoundDrawableTintList(ColorStateList tintList) {
        if (this.mDrawableTint == null) {
            this.mDrawableTint = new TintInfo();
        }
        this.mDrawableTint.mTintList = tintList;
        this.mDrawableTint.mHasTintList = tintList != null;
        setCompoundTints();
    }

    PorterDuff.Mode getCompoundDrawableTintMode() {
        if (this.mDrawableTint != null) {
            return this.mDrawableTint.mTintMode;
        }
        return null;
    }

    void setCompoundDrawableTintMode(PorterDuff.Mode tintMode) {
        if (this.mDrawableTint == null) {
            this.mDrawableTint = new TintInfo();
        }
        this.mDrawableTint.mTintMode = tintMode;
        this.mDrawableTint.mHasTintMode = tintMode != null;
        setCompoundTints();
    }

    private void setCompoundTints() {
        this.mDrawableLeftTint = this.mDrawableTint;
        this.mDrawableTopTint = this.mDrawableTint;
        this.mDrawableRightTint = this.mDrawableTint;
        this.mDrawableBottomTint = this.mDrawableTint;
        this.mDrawableStartTint = this.mDrawableTint;
        this.mDrawableEndTint = this.mDrawableTint;
    }

    private void setCompoundDrawables(Drawable drawableLeft, Drawable drawableTop, Drawable drawableRight, Drawable drawableBottom, Drawable drawableStart, Drawable drawableEnd) {
        if (drawableStart != null || drawableEnd != null) {
            Drawable[] existingRel = this.mView.getCompoundDrawablesRelative();
            Drawable start = drawableStart != null ? drawableStart : existingRel[0];
            Drawable top = drawableTop != null ? drawableTop : existingRel[1];
            Drawable end = drawableEnd != null ? drawableEnd : existingRel[2];
            this.mView.setCompoundDrawablesRelativeWithIntrinsicBounds(start, top, end, drawableBottom != null ? drawableBottom : existingRel[3]);
            return;
        }
        if (drawableLeft != null || drawableTop != null || drawableRight != null || drawableBottom != null) {
            Drawable[] existingRel2 = this.mView.getCompoundDrawablesRelative();
            if (existingRel2[0] != null || existingRel2[2] != null) {
                Drawable top2 = drawableTop != null ? drawableTop : existingRel2[1];
                Drawable bottom = drawableBottom != null ? drawableBottom : existingRel2[3];
                this.mView.setCompoundDrawablesRelativeWithIntrinsicBounds(existingRel2[0], top2, existingRel2[2], bottom);
            } else {
                Drawable[] existingAbs = this.mView.getCompoundDrawables();
                this.mView.setCompoundDrawablesWithIntrinsicBounds(drawableLeft != null ? drawableLeft : existingAbs[0], drawableTop != null ? drawableTop : existingAbs[1], drawableRight != null ? drawableRight : existingAbs[2], drawableBottom != null ? drawableBottom : existingAbs[3]);
            }
        }
    }

    void populateSurroundingTextIfNeeded(TextView textView, InputConnection inputConnection, EditorInfo editorInfo) {
        if (Build.VERSION.SDK_INT < 30 && inputConnection != null) {
            EditorInfoCompat.setInitialSurroundingText(editorInfo, textView.getText());
        }
    }

    static class Api26Impl {
        private static Paint sPaint;
        private static final LruCache<VarCacheKey, Typeface> sVariationsCache = new LruCache<>(30);

        private static class VarCacheKey {
            private final String mFontVariationSettings;
            private final Typeface mTypeface;
            private final int mWeightAdjustment;

            VarCacheKey(Typeface typeface, String fontVariationSettings, int weightAdjustment) {
                this.mTypeface = typeface;
                this.mFontVariationSettings = fontVariationSettings;
                this.mWeightAdjustment = weightAdjustment;
            }

            public boolean equals(Object o) {
                if (!(o instanceof VarCacheKey)) {
                    return false;
                }
                VarCacheKey cacheKey = (VarCacheKey) o;
                return this.mWeightAdjustment == cacheKey.mWeightAdjustment && Objects.equals(this.mTypeface, cacheKey.mTypeface) && Objects.equals(this.mFontVariationSettings, cacheKey.mFontVariationSettings);
            }

            public int hashCode() {
                return Objects.hash(this.mTypeface, this.mFontVariationSettings, Integer.valueOf(this.mWeightAdjustment));
            }
        }

        private Api26Impl() {
        }

        static String getFontVariationSettings(TextView textView) {
            return textView.getFontVariationSettings();
        }

        static boolean setFontVariationSettings(TextView textView, String fontVariationSettings) {
            if (Objects.equals(textView.getFontVariationSettings(), fontVariationSettings)) {
                textView.setFontVariationSettings("");
            }
            return textView.setFontVariationSettings(fontVariationSettings);
        }

        private static float clampWeight(float value) {
            if (value < 1.0f) {
                return 1.0f;
            }
            return Math.min(value, 1000.0f);
        }

        static String adjustFontVariationSettings(String fontVariationSettings, int fontWeightAdjustment) {
            FontVariationAxis[] axes;
            if (fontWeightAdjustment == 0) {
                return fontVariationSettings;
            }
            if (TextUtils.isEmpty(fontVariationSettings)) {
                axes = new FontVariationAxis[0];
            } else {
                axes = FontVariationAxis.fromFontVariationSettings(fontVariationSettings);
                if (axes == null) {
                    return fontVariationSettings;
                }
            }
            boolean wghtAdjusted = false;
            for (int i = 0; i < axes.length; i++) {
                FontVariationAxis axis = axes[i];
                if ("wght".equals(axis.getTag())) {
                    axes[i] = new FontVariationAxis("wght", clampWeight(axis.getStyleValue() + fontWeightAdjustment));
                    wghtAdjusted = true;
                }
            }
            if (!wghtAdjusted) {
                FontVariationAxis[] newAxes = new FontVariationAxis[axes.length + 1];
                System.arraycopy(axes, 0, newAxes, 0, axes.length);
                newAxes[axes.length] = new FontVariationAxis("wght", clampWeight(fontWeightAdjustment + 400));
                axes = newAxes;
            }
            return FontVariationAxis.toFontVariationSettings(axes);
        }

        static Typeface createVariationInstance(Typeface baseTypeface, String fontVariationSettings, int fontAdjustment) {
            Paint paint;
            VarCacheKey cacheKey = new VarCacheKey(baseTypeface, fontVariationSettings, fontAdjustment);
            Typeface result = sVariationsCache.get(cacheKey);
            if (result != null) {
                return result;
            }
            if (sPaint != null) {
                paint = sPaint;
            } else {
                paint = new Paint();
                sPaint = paint;
            }
            String fontVariationSettings2 = adjustFontVariationSettings(fontVariationSettings, fontAdjustment);
            if (Objects.equals(paint.getFontVariationSettings(), fontVariationSettings2)) {
                paint.setFontVariationSettings(null);
            }
            paint.setTypeface(baseTypeface);
            boolean effective = paint.setFontVariationSettings(fontVariationSettings2);
            if (!effective) {
                return null;
            }
            Typeface result2 = paint.getTypeface();
            sVariationsCache.put(cacheKey, result2);
            return result2;
        }

        static int getAutoSizeStepGranularity(TextView textView) {
            return textView.getAutoSizeStepGranularity();
        }

        static void setAutoSizeTextTypeUniformWithConfiguration(TextView textView, int autoSizeMinTextSize, int autoSizeMaxTextSize, int autoSizeStepGranularity, int unit) {
            textView.setAutoSizeTextTypeUniformWithConfiguration(autoSizeMinTextSize, autoSizeMaxTextSize, autoSizeStepGranularity, unit);
        }

        static void setAutoSizeTextTypeUniformWithPresetSizes(TextView textView, int[] presetSizes, int unit) {
            textView.setAutoSizeTextTypeUniformWithPresetSizes(presetSizes, unit);
        }
    }

    static class Api24Impl {
        private Api24Impl() {
        }

        static void setTextLocales(TextView textView, LocaleList locales) {
            textView.setTextLocales(locales);
        }

        static LocaleList forLanguageTags(String list) {
            return LocaleList.forLanguageTags(list);
        }
    }

    static class Api28Impl {
        private Api28Impl() {
        }

        static Typeface create(Typeface family, int weight, boolean italic) {
            return Typeface.create(family, weight, italic);
        }
    }

    static class FontVariationSettingsManager {
        private static final String TAG = "FontVarSettings";
        private String mFontVariationSettings;
        private int mFontWeightAdjustmentForTesting = -1;
        private Typeface mLastKnownTypefaceSetOnPaint;
        private Typeface mOriginalTypeface;
        private final TextView mTextView;
        private final Consumer<Typeface> mTypefaceSetter;

        FontVariationSettingsManager(TextView textView, Consumer<Typeface> typefaceSetter) {
            this.mTextView = textView;
            this.mTypefaceSetter = typefaceSetter;
        }

        public boolean setFontVariationSettings(String fontVariationSettings) {
            Typeface baseTypeface = this.mOriginalTypeface;
            Paint paint = this.mTextView.getPaint();
            if (this.mLastKnownTypefaceSetOnPaint != paint.getTypeface()) {
                Log.w(TAG, "getPaint().getTypeface() changed unexpectedly. App code should not modify the result of getPaint().");
                baseTypeface = paint.getTypeface();
            }
            int fontAdjustment = getFontWeightAdjustment();
            if (fontAdjustment == Integer.MAX_VALUE) {
                fontAdjustment = 0;
            }
            Typeface variationTypefaceInstance = Api26Impl.createVariationInstance(baseTypeface, fontVariationSettings, fontAdjustment);
            if (variationTypefaceInstance != null) {
                setTypefaceInternal(variationTypefaceInstance);
                this.mFontVariationSettings = fontVariationSettings;
                return true;
            }
            return false;
        }

        public String getFontVariationSettings() {
            return this.mFontVariationSettings;
        }

        int getFontWeightAdjustment() {
            if (this.mFontWeightAdjustmentForTesting != -1) {
                return this.mFontWeightAdjustmentForTesting;
            }
            if (Build.VERSION.SDK_INT < 31) {
                return 0;
            }
            Resources res = this.mTextView.getContext().getResources();
            int adjustment = res.getConfiguration().fontWeightAdjustment;
            if (adjustment == Integer.MAX_VALUE) {
                return 0;
            }
            return adjustment;
        }

        void setFontWeightAdjustmentForTesting(int fontWeightAdjustmentForTesting) {
            this.mFontWeightAdjustmentForTesting = fontWeightAdjustmentForTesting;
        }

        public void setTypeface(Typeface tf) {
            this.mOriginalTypeface = tf;
            setTypefaceInternal(tf);
        }

        public Typeface getTypeface() {
            return this.mOriginalTypeface;
        }

        private void setTypefaceInternal(Typeface tf) {
            this.mLastKnownTypefaceSetOnPaint = tf;
            this.mTypefaceSetter.accept(tf);
        }
    }
}
