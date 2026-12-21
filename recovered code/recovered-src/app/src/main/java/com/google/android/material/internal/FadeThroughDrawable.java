package com.google.android.material.internal;

import android.graphics.Canvas;
import android.graphics.ColorFilter;
import android.graphics.drawable.Drawable;
import androidx.core.graphics.drawable.DrawableCompat;

/* JADX INFO: loaded from: classes.dex */
public class FadeThroughDrawable extends Drawable {
    private final float[] alphas;
    private final Drawable fadeInDrawable;
    private final Drawable fadeOutDrawable;
    private float progress;

    public FadeThroughDrawable(Drawable fadeOutDrawable, Drawable fadeInDrawable) {
        Drawable emptyDrawable;
        Drawable emptyDrawable2;
        int outLayoutDir;
        if (fadeOutDrawable != null) {
            emptyDrawable = fadeOutDrawable.getConstantState().newDrawable().mutate();
        } else {
            emptyDrawable = new EmptyDrawable();
        }
        this.fadeOutDrawable = emptyDrawable;
        if (fadeInDrawable != null) {
            emptyDrawable2 = fadeInDrawable.getConstantState().newDrawable().mutate();
        } else {
            emptyDrawable2 = new EmptyDrawable();
        }
        this.fadeInDrawable = emptyDrawable2;
        if (fadeOutDrawable != null) {
            outLayoutDir = DrawableCompat.getLayoutDirection(fadeOutDrawable);
        } else {
            outLayoutDir = 3;
        }
        int inLayoutDir = fadeInDrawable != null ? DrawableCompat.getLayoutDirection(fadeInDrawable) : 3;
        DrawableCompat.setLayoutDirection(this.fadeOutDrawable, outLayoutDir);
        DrawableCompat.setLayoutDirection(this.fadeInDrawable, inLayoutDir);
        this.fadeInDrawable.setAlpha(0);
        this.alphas = new float[2];
    }

    @Override // android.graphics.drawable.Drawable
    public void draw(Canvas canvas) {
        this.fadeOutDrawable.draw(canvas);
        this.fadeInDrawable.draw(canvas);
    }

    @Override // android.graphics.drawable.Drawable
    public void setBounds(int left, int top, int right, int bottom) {
        super.setBounds(left, top, right, bottom);
        this.fadeOutDrawable.setBounds(left, top, right, bottom);
        this.fadeInDrawable.setBounds(left, top, right, bottom);
    }

    @Override // android.graphics.drawable.Drawable
    public int getIntrinsicWidth() {
        return Math.max(this.fadeOutDrawable.getIntrinsicWidth(), this.fadeInDrawable.getIntrinsicWidth());
    }

    @Override // android.graphics.drawable.Drawable
    public int getIntrinsicHeight() {
        return Math.max(this.fadeOutDrawable.getIntrinsicHeight(), this.fadeInDrawable.getIntrinsicHeight());
    }

    @Override // android.graphics.drawable.Drawable
    public int getMinimumWidth() {
        return Math.max(this.fadeOutDrawable.getMinimumWidth(), this.fadeInDrawable.getMinimumWidth());
    }

    @Override // android.graphics.drawable.Drawable
    public int getMinimumHeight() {
        return Math.max(this.fadeOutDrawable.getMinimumHeight(), this.fadeInDrawable.getMinimumHeight());
    }

    @Override // android.graphics.drawable.Drawable
    public void setAlpha(int alpha) {
        float f = this.progress;
        Drawable drawable = this.fadeOutDrawable;
        if (f <= 0.5f) {
            drawable.setAlpha(alpha);
            this.fadeInDrawable.setAlpha(0);
        } else {
            drawable.setAlpha(0);
            this.fadeInDrawable.setAlpha(alpha);
        }
        invalidateSelf();
    }

    @Override // android.graphics.drawable.Drawable
    public void setColorFilter(ColorFilter colorFilter) {
        this.fadeOutDrawable.setColorFilter(colorFilter);
        this.fadeInDrawable.setColorFilter(colorFilter);
        invalidateSelf();
    }

    @Override // android.graphics.drawable.Drawable
    public int getOpacity() {
        return -3;
    }

    @Override // android.graphics.drawable.Drawable
    public boolean isStateful() {
        return this.fadeOutDrawable.isStateful() || this.fadeInDrawable.isStateful();
    }

    @Override // android.graphics.drawable.Drawable
    public boolean setState(int[] stateSet) {
        boolean fadeOutDrawableState = this.fadeOutDrawable.setState(stateSet);
        boolean fadeInDrawableState = this.fadeInDrawable.setState(stateSet);
        return fadeOutDrawableState || fadeInDrawableState;
    }

    public void setProgress(float progress) {
        if (this.progress != progress) {
            this.progress = progress;
            FadeThroughUtils.calculateFadeOutAndInAlphas(progress, this.alphas);
            this.fadeOutDrawable.setAlpha((int) (this.alphas[0] * 255.0f));
            this.fadeInDrawable.setAlpha((int) (this.alphas[1] * 255.0f));
            invalidateSelf();
        }
    }

    private static class EmptyDrawable extends Drawable {
        private EmptyDrawable() {
        }

        @Override // android.graphics.drawable.Drawable
        public void draw(Canvas canvas) {
        }

        @Override // android.graphics.drawable.Drawable
        public void setAlpha(int alpha) {
        }

        @Override // android.graphics.drawable.Drawable
        public void setColorFilter(ColorFilter colorFilter) {
        }

        @Override // android.graphics.drawable.Drawable
        public int getOpacity() {
            return -2;
        }
    }
}
