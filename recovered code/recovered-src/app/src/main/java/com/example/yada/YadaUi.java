package com.example.yada;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import kotlin.Lazy;
import kotlin.LazyKt;
import kotlin.Metadata;
import kotlin.Unit;
import kotlin.jvm.functions.Function0;
import kotlin.jvm.internal.Intrinsics;
import kotlin.math.MathKt;

/* JADX INFO: compiled from: YadaUi.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000\u008e\u0001\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u0007\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010\b\n\u0002\b\u0004\n\u0002\u0010\u000e\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0002\n\u0002\b\u000e\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u0015\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0010\u000b\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0004\b\u0000\u0018\u00002\u00020\u0001B\u000f\u0012\u0006\u0010\u0002\u001a\u00020\u0003¢\u0006\u0004\b\u0004\u0010\u0005J\u000e\u0010\u0013\u001a\u00020\u00142\u0006\u0010\u0015\u001a\u00020\u0014J\u000e\u0010\u0016\u001a\u00020\u00142\u0006\u0010\u0015\u001a\u00020\u0014J\u0018\u0010\u0017\u001a\n \n*\u0004\u0018\u00010\t0\t2\u0006\u0010\u0018\u001a\u00020\u0019H\u0002J4\u0010\u001a\u001a\u00020\u001b2\u0006\u0010\u0015\u001a\u00020\u00192\u0006\u0010\u001c\u001a\u00020\u00142\b\b\u0002\u0010\u001d\u001a\u00020\u00142\b\b\u0002\u0010\u0018\u001a\u00020\u00142\b\b\u0002\u0010\u001e\u001a\u00020\u0014J\u0006\u0010\u001f\u001a\u00020 J\u0006\u0010!\u001a\u00020 J\u0006\u0010\"\u001a\u00020#J\u0006\u0010$\u001a\u00020%J&\u0010&\u001a\u00020'*\u00020 2\u0006\u0010(\u001a\u00020%2\b\b\u0002\u0010)\u001a\u00020\u00142\b\b\u0002\u0010*\u001a\u00020\u0014J:\u0010+\u001a\u00020'*\u00020 2\u0006\u0010(\u001a\u00020%2\b\b\u0002\u0010,\u001a\u00020\u00142\b\b\u0002\u0010)\u001a\u00020\u00142\b\b\u0002\u0010-\u001a\u00020\u00142\b\b\u0002\u0010\u0018\u001a\u00020\u0007JT\u0010.\u001a\u00020'*\u00020#2\u0006\u0010(\u001a\u00020%2\u0006\u0010,\u001a\u00020\u00142\u0006\u0010)\u001a\u00020\u00142\b\b\u0002\u0010\u001e\u001a\u00020\u00142\b\b\u0002\u0010/\u001a\u00020\u00142\b\b\u0002\u0010*\u001a\u00020\u00142\b\b\u0002\u00100\u001a\u00020\u00142\b\b\u0002\u00101\u001a\u00020\u0014J\u001c\u00102\u001a\u00020'*\u00020%2\u0006\u00103\u001a\u00020\u00142\b\b\u0002\u00104\u001a\u00020\u0014J6\u00105\u001a\u0002062\u0006\u0010\u001d\u001a\u00020\u00142\u0006\u00107\u001a\u00020\u00142\b\b\u0002\u00108\u001a\u00020\u00142\n\b\u0002\u00109\u001a\u0004\u0018\u00010:2\b\b\u0002\u0010;\u001a\u00020<J$\u0010=\u001a\u00020#2\b\b\u0002\u0010\u001d\u001a\u00020\u00142\b\b\u0002\u00107\u001a\u00020\u00142\b\b\u0002\u00108\u001a\u00020\u0014J$\u0010>\u001a\u00020'*\u00020%2\n\b\u0002\u0010?\u001a\u0004\u0018\u00010\u00192\f\u0010>\u001a\b\u0012\u0004\u0012\u00020'0@J\"\u0010A\u001a\u00020%2\u0006\u0010B\u001a\u00020C2\b\b\u0002\u0010D\u001a\u00020\u00142\b\b\u0002\u0010\u001c\u001a\u00020\u0014J$\u0010E\u001a\u00020#2\u0006\u0010B\u001a\u00020C2\u0006\u0010?\u001a\u00020\u00192\f\u0010>\u001a\b\u0012\u0004\u0012\u00020'0@J2\u0010F\u001a\u00020 2\u0006\u0010G\u001a\u00020\u00192\n\b\u0002\u0010B\u001a\u0004\u0018\u00010C2\b\b\u0002\u0010H\u001a\u00020I2\f\u0010>\u001a\b\u0012\u0004\u0012\u00020'0@J\u000e\u0010J\u001a\u00020K2\u0006\u0010L\u001a\u00020\u0014J\u0012\u0010M\u001a\u00020%2\n\b\u0002\u0010?\u001a\u0004\u0018\u00010\u0019J\u0010\u0010N\u001a\u00020%2\b\b\u0002\u0010\u001d\u001a\u00020\u0014R\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0006\u001a\u00020\u0007X\u0082\u0004¢\u0006\u0002\n\u0000R\u0016\u0010\b\u001a\n \n*\u0004\u0018\u00010\t0\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u0016\u0010\u000b\u001a\n \n*\u0004\u0018\u00010\t0\tX\u0082\u0004¢\u0006\u0002\n\u0000R\u0016\u0010\f\u001a\n \n*\u0004\u0018\u00010\t0\tX\u0082\u0004¢\u0006\u0002\n\u0000R#\u0010\r\u001a\n \n*\u0004\u0018\u00010\u000e0\u000e8BX\u0082\u0084\u0002¢\u0006\f\n\u0004\b\u0011\u0010\u0012\u001a\u0004\b\u000f\u0010\u0010¨\u0006O"}, d2 = {"Lcom/example/yada/YadaUi;", "", "context", "Landroid/content/Context;", "<init>", "(Landroid/content/Context;)V", "density", "", "regular", "Landroid/graphics/Typeface;", "kotlin.jvm.PlatformType", "semibold", "bold", "emblem", "Landroid/graphics/Bitmap;", "getEmblem", "()Landroid/graphics/Bitmap;", "emblem$delegate", "Lkotlin/Lazy;", "dp", "", "value", "px", "font", "weight", "", "label", "Landroid/widget/TextView;", "size", TypedValues.Custom.S_COLOR, "gravity", "column", "Landroid/widget/LinearLayout;", "row", TypedValues.AttributesType.S_FRAME, "Landroid/widget/FrameLayout;", "space", "Landroid/view/View;", "block", "", "view", "height", "top", "cell", "width", "gap", "place", "left", "right", "bottom", "inset", "horizontal", "vertical", "box", "Landroid/graphics/drawable/GradientDrawable;", "radius", "stroke", "colors", "", "orientation", "Landroid/graphics/drawable/GradientDrawable$Orientation;", "card", "action", "description", "Lkotlin/Function0;", "icon", "glyph", "Lcom/example/yada/Glyph;", "tint", "iconButton", "button", "title", "primary", "", "artwork", "Landroid/widget/ImageView;", "resource", "brand", "hairline", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class YadaUi {
    private final Typeface bold;
    private final Context context;
    private final float density;

    /* JADX INFO: renamed from: emblem$delegate, reason: from kotlin metadata */
    private final Lazy emblem;
    private final Typeface regular;
    private final Typeface semibold;

    public YadaUi(Context context) {
        Intrinsics.checkNotNullParameter(context, "context");
        this.context = context;
        this.density = this.context.getResources().getDisplayMetrics().density;
        this.regular = font("Regular");
        this.semibold = font("SemiBold");
        this.bold = font("Bold");
        this.emblem = LazyKt.lazy(new Function0() { // from class: com.example.yada.YadaUi$$ExternalSyntheticLambda0
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return BitmapFactory.decodeResource(this.f$0.context.getResources(), R.drawable.yada_brand_reference);
            }
        });
    }

    /* JADX INFO: Access modifiers changed from: private */
    public final Bitmap getEmblem() {
        return (Bitmap) this.emblem.getValue();
    }

    public final int dp(int value) {
        return MathKt.roundToInt(value * this.density);
    }

    public final int px(int value) {
        return value < 0 ? value : dp(value);
    }

    private final Typeface font(String weight) {
        return Typeface.createFromAsset(this.context.getAssets(), "fonts/IBMPlexSansArabic-" + weight + ".ttf");
    }

    public static /* synthetic */ TextView label$default(YadaUi yadaUi, String str, int i, int i2, int i3, int i4, int i5, Object obj) {
        return yadaUi.label(str, i, (i5 & 4) != 0 ? Palette.INSTANCE.getText() : i2, (i5 & 8) != 0 ? 400 : i3, (i5 & 16) != 0 ? 21 : i4);
    }

    public final TextView label(String value, int size, int color, int weight, int gravity) {
        Typeface typeface;
        Intrinsics.checkNotNullParameter(value, "value");
        TextView textView = new TextView(this.context);
        textView.setText(value);
        textView.setTextSize(size);
        textView.setTextColor(color);
        switch (weight) {
            case 600:
                typeface = this.semibold;
                break;
            case TypedValues.TransitionType.TYPE_DURATION /* 700 */:
                typeface = this.bold;
                break;
            default:
                typeface = this.regular;
                break;
        }
        textView.setTypeface(typeface);
        textView.setGravity(gravity);
        textView.setTextDirection(7);
        textView.setIncludeFontPadding(false);
        return textView;
    }

    public final LinearLayout column() {
        LinearLayout linearLayout = new LinearLayout(this.context);
        linearLayout.setOrientation(1);
        linearLayout.setLayoutDirection(1);
        return linearLayout;
    }

    public final LinearLayout row() {
        LinearLayout linearLayout = new LinearLayout(this.context);
        linearLayout.setOrientation(0);
        linearLayout.setLayoutDirection(1);
        linearLayout.setGravity(16);
        linearLayout.setBaselineAligned(false);
        return linearLayout;
    }

    public final FrameLayout frame() {
        FrameLayout frameLayout = new FrameLayout(this.context);
        frameLayout.setLayoutDirection(1);
        return frameLayout;
    }

    public final View space() {
        View view = new View(this.context);
        view.setImportantForAccessibility(2);
        return view;
    }

    public static /* synthetic */ void block$default(YadaUi yadaUi, LinearLayout linearLayout, View view, int i, int i2, int i3, Object obj) {
        if ((i3 & 2) != 0) {
            i = -2;
        }
        if ((i3 & 4) != 0) {
            i2 = 0;
        }
        yadaUi.block(linearLayout, view, i, i2);
    }

    public final void block(LinearLayout $this$block, View view, int height, int top) {
        Intrinsics.checkNotNullParameter($this$block, "<this>");
        Intrinsics.checkNotNullParameter(view, "view");
        LinearLayout.LayoutParams layoutParams = new LinearLayout.LayoutParams(-1, px(height));
        layoutParams.topMargin = dp(top);
        Unit unit = Unit.INSTANCE;
        $this$block.addView(view, layoutParams);
    }

    public static /* synthetic */ void cell$default(YadaUi yadaUi, LinearLayout linearLayout, View view, int i, int i2, int i3, float f, int i4, Object obj) {
        if ((i4 & 2) != 0) {
            i = -2;
        }
        if ((i4 & 4) != 0) {
            i2 = -2;
        }
        if ((i4 & 8) != 0) {
            i3 = 0;
        }
        if ((i4 & 16) != 0) {
            f = 0.0f;
        }
        yadaUi.cell(linearLayout, view, i, i2, i3, f);
    }

    public final void cell(LinearLayout $this$cell, View view, int width, int height, int gap, float weight) {
        Intrinsics.checkNotNullParameter($this$cell, "<this>");
        Intrinsics.checkNotNullParameter(view, "view");
        LinearLayout.LayoutParams layoutParams = new LinearLayout.LayoutParams(px(width), px(height), weight);
        layoutParams.setMarginStart(dp(gap));
        Unit unit = Unit.INSTANCE;
        $this$cell.addView(view, layoutParams);
    }

    public static /* synthetic */ void place$default(YadaUi yadaUi, FrameLayout frameLayout, View view, int i, int i2, int i3, int i4, int i5, int i6, int i7, int i8, Object obj) {
        yadaUi.place(frameLayout, view, i, i2, (i8 & 8) != 0 ? 53 : i3, (i8 & 16) != 0 ? 0 : i4, (i8 & 32) != 0 ? 0 : i5, (i8 & 64) != 0 ? 0 : i6, (i8 & 128) != 0 ? 0 : i7);
    }

    public final void place(FrameLayout $this$place, View view, int width, int height, int gravity, int left, int top, int right, int bottom) {
        Intrinsics.checkNotNullParameter($this$place, "<this>");
        Intrinsics.checkNotNullParameter(view, "view");
        FrameLayout.LayoutParams layoutParams = new FrameLayout.LayoutParams(px(width), px(height), gravity);
        layoutParams.setMargins(dp(left), dp(top), dp(right), dp(bottom));
        Unit unit = Unit.INSTANCE;
        $this$place.addView(view, layoutParams);
    }

    public static /* synthetic */ void inset$default(YadaUi yadaUi, View view, int i, int i2, int i3, Object obj) {
        if ((i3 & 2) != 0) {
            i2 = 0;
        }
        yadaUi.inset(view, i, i2);
    }

    public final void inset(View $this$inset, int horizontal, int vertical) {
        Intrinsics.checkNotNullParameter($this$inset, "<this>");
        $this$inset.setPadding(dp(horizontal), dp(vertical), dp(horizontal), dp(vertical));
    }

    public static /* synthetic */ GradientDrawable box$default(YadaUi yadaUi, int i, int i2, int i3, int[] iArr, GradientDrawable.Orientation orientation, int i4, Object obj) {
        return yadaUi.box(i, i2, (i4 & 4) != 0 ? 0 : i3, (i4 & 8) != 0 ? null : iArr, (i4 & 16) != 0 ? GradientDrawable.Orientation.TL_BR : orientation);
    }

    public final GradientDrawable box(int color, int radius, int stroke, int[] colors, GradientDrawable.Orientation orientation) {
        Intrinsics.checkNotNullParameter(orientation, "orientation");
        GradientDrawable gradientDrawable = new GradientDrawable();
        gradientDrawable.setCornerRadius(dp(radius));
        if (colors == null) {
            gradientDrawable.setColor(color);
        } else {
            gradientDrawable.setOrientation(orientation);
            gradientDrawable.setColors(colors);
        }
        if (stroke != 0) {
            gradientDrawable.setStroke(dp(1), stroke);
        }
        return gradientDrawable;
    }

    public static /* synthetic */ FrameLayout card$default(YadaUi yadaUi, int i, int i2, int i3, int i4, Object obj) {
        if ((i4 & 1) != 0) {
            i = Palette.INSTANCE.getSurface();
        }
        if ((i4 & 2) != 0) {
            i2 = 20;
        }
        if ((i4 & 4) != 0) {
            i3 = Palette.INSTANCE.getOutline();
        }
        return yadaUi.card(i, i2, i3);
    }

    public final FrameLayout card(int color, int radius, int stroke) {
        FrameLayout frameLayoutFrame = frame();
        frameLayoutFrame.setBackground(box$default(this, color, radius, stroke, null, null, 24, null));
        frameLayoutFrame.setClipToOutline(true);
        return frameLayoutFrame;
    }

    public static /* synthetic */ void action$default(YadaUi yadaUi, View view, String str, Function0 function0, int i, Object obj) {
        if ((i & 1) != 0) {
            str = null;
        }
        yadaUi.action(view, str, function0);
    }

    public final void action(View $this$action, String description, final Function0<Unit> action) {
        Intrinsics.checkNotNullParameter($this$action, "<this>");
        Intrinsics.checkNotNullParameter(action, "action");
        if (description != null) {
            $this$action.setContentDescription(description);
            if ($this$action instanceof ViewGroup) {
                int childCount = ((ViewGroup) $this$action).getChildCount();
                for (int index = 0; index < childCount; index++) {
                    ((ViewGroup) $this$action).getChildAt(index).setImportantForAccessibility(4);
                }
            }
        }
        $this$action.setForeground(new RippleDrawable(ColorStateList.valueOf(821021062), null, box$default(this, -1, 16, 0, null, null, 28, null)));
        if (Build.VERSION.SDK_INT >= 26) {
            $this$action.setDefaultFocusHighlightEnabled(false);
        }
        $this$action.setOnClickListener(new View.OnClickListener() { // from class: com.example.yada.YadaUi$$ExternalSyntheticLambda1
            @Override // android.view.View.OnClickListener
            public final void onClick(View view) {
                action.invoke();
            }
        });
        $this$action.setFocusable(true);
    }

    public static /* synthetic */ View icon$default(YadaUi yadaUi, Glyph glyph, int i, int i2, int i3, Object obj) {
        if ((i3 & 2) != 0) {
            i = Palette.INSTANCE.getGold();
        }
        if ((i3 & 4) != 0) {
            i2 = 24;
        }
        return yadaUi.icon(glyph, i, i2);
    }

    public final View icon(Glyph glyph, int tint, int size) {
        Intrinsics.checkNotNullParameter(glyph, "glyph");
        return new IconView(this.context, glyph, tint, dp(size));
    }

    public final FrameLayout iconButton(Glyph glyph, String description, Function0<Unit> action) {
        Intrinsics.checkNotNullParameter(glyph, "glyph");
        Intrinsics.checkNotNullParameter(description, "description");
        Intrinsics.checkNotNullParameter(action, "action");
        FrameLayout frameLayoutCard$default = card$default(this, 0, 24, 0, 5, null);
        place$default(this, frameLayoutCard$default, icon(glyph, Palette.INSTANCE.getGold(), 21), -1, -1, 0, 0, 0, 0, 0, 248, null);
        action(frameLayoutCard$default, description, action);
        return frameLayoutCard$default;
    }

    public static /* synthetic */ LinearLayout button$default(YadaUi yadaUi, String str, Glyph glyph, boolean z, Function0 function0, int i, Object obj) {
        if ((i & 2) != 0) {
            glyph = null;
        }
        if ((i & 4) != 0) {
            z = true;
        }
        return yadaUi.button(str, glyph, z, function0);
    }

    public final LinearLayout button(String title, Glyph glyph, boolean primary, Function0<Unit> action) {
        GradientDrawable gradientDrawableBox$default;
        Intrinsics.checkNotNullParameter(title, "title");
        Intrinsics.checkNotNullParameter(action, "action");
        LinearLayout linearLayoutRow = row();
        linearLayoutRow.setGravity(17);
        inset$default(this, linearLayoutRow, 15, 0, 2, null);
        if (primary) {
            gradientDrawableBox$default = box$default(this, Palette.INSTANCE.getGold(), 12, -534638, new int[]{-336999, -2709675}, null, 16, null);
        } else {
            gradientDrawableBox$default = box$default(this, Palette.INSTANCE.getRaised(), 12, Palette.INSTANCE.getOutline(), null, null, 24, null);
        }
        linearLayoutRow.setBackground(gradientDrawableBox$default);
        Palette palette = Palette.INSTANCE;
        int ink = primary ? palette.getInk() : palette.getGold();
        cell$default(this, linearLayoutRow, label$default(this, title, 14, ink, TypedValues.TransitionType.TYPE_DURATION, 0, 16, null), 0, -1, 0, 0.0f, 26, null);
        if (glyph != null) {
            cell$default(this, linearLayoutRow, icon(glyph, ink, 15), 16, -1, 8, 0.0f, 16, null);
        }
        action(linearLayoutRow, title, action);
        return linearLayoutRow;
    }

    public final ImageView artwork(int resource) {
        ImageView imageView = new ImageView(this.context);
        imageView.setScaleType(ImageView.ScaleType.CENTER_CROP);
        imageView.setImageResource(resource);
        imageView.setImportantForAccessibility(2);
        return imageView;
    }

    public static /* synthetic */ View brand$default(YadaUi yadaUi, String str, int i, Object obj) {
        if ((i & 1) != 0) {
            str = null;
        }
        return yadaUi.brand(str);
    }

    public final View brand(String description) {
        return new View(description, this, this.context) { // from class: com.example.yada.YadaUi.brand.1
            private final Paint paint;
            final /* synthetic */ YadaUi this$0;

            /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
            {
                super($super_call_param$1);
                this.this$0 = this;
                this.paint = new Paint(3);
                setContentDescription(description);
                setImportantForAccessibility(description == null ? 2 : 1);
            }

            @Override // android.view.View
            protected void onDraw(Canvas canvas) {
                Intrinsics.checkNotNullParameter(canvas, "canvas");
                RectF target = new RectF(0.0f, 0.0f, getWidth(), getHeight());
                Rect source = new Rect(6, 397, 566, 957);
                Path clip = new Path();
                clip.addOval(target, Path.Direction.CW);
                canvas.save();
                canvas.clipPath(clip);
                canvas.drawBitmap(this.this$0.getEmblem(), source, target, this.paint);
                canvas.restore();
            }
        };
    }

    public static /* synthetic */ View hairline$default(YadaUi yadaUi, int i, int i2, Object obj) {
        if ((i2 & 1) != 0) {
            i = Palette.INSTANCE.getOutline();
        }
        return yadaUi.hairline(i);
    }

    public final View hairline(int color) {
        View viewSpace = space();
        viewSpace.setBackgroundColor(color);
        return viewSpace;
    }
}
