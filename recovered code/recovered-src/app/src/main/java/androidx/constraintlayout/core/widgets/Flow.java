package androidx.constraintlayout.core.widgets;

import androidx.constraintlayout.core.LinearSystem;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;

/* JADX INFO: loaded from: classes.dex */
public class Flow extends VirtualLayout {
    public static final int HORIZONTAL_ALIGN_CENTER = 2;
    public static final int HORIZONTAL_ALIGN_END = 1;
    public static final int HORIZONTAL_ALIGN_START = 0;
    public static final int VERTICAL_ALIGN_BASELINE = 3;
    public static final int VERTICAL_ALIGN_BOTTOM = 1;
    public static final int VERTICAL_ALIGN_CENTER = 2;
    public static final int VERTICAL_ALIGN_TOP = 0;
    public static final int WRAP_ALIGNED = 2;
    public static final int WRAP_CHAIN = 1;
    public static final int WRAP_CHAIN_NEW = 3;
    public static final int WRAP_NONE = 0;
    private ConstraintWidget[] mDisplayedWidgets;
    private int mHorizontalStyle = -1;
    private int mVerticalStyle = -1;
    private int mFirstHorizontalStyle = -1;
    private int mFirstVerticalStyle = -1;
    private int mLastHorizontalStyle = -1;
    private int mLastVerticalStyle = -1;
    private float mHorizontalBias = 0.5f;
    private float mVerticalBias = 0.5f;
    private float mFirstHorizontalBias = 0.5f;
    private float mFirstVerticalBias = 0.5f;
    private float mLastHorizontalBias = 0.5f;
    private float mLastVerticalBias = 0.5f;
    private int mHorizontalGap = 0;
    private int mVerticalGap = 0;
    private int mHorizontalAlign = 2;
    private int mVerticalAlign = 2;
    private int mWrapMode = 0;
    private int mMaxElementsWrap = -1;
    private int mOrientation = 0;
    private ArrayList<WidgetsList> mChainList = new ArrayList<>();
    private ConstraintWidget[] mAlignedBiggestElementsInRows = null;
    private ConstraintWidget[] mAlignedBiggestElementsInCols = null;
    private int[] mAlignedDimensions = null;
    private int mDisplayedWidgetsCount = 0;

    @Override // androidx.constraintlayout.core.widgets.HelperWidget, androidx.constraintlayout.core.widgets.ConstraintWidget
    public void copy(ConstraintWidget src, HashMap<ConstraintWidget, ConstraintWidget> map) {
        super.copy(src, map);
        Flow srcFLow = (Flow) src;
        this.mHorizontalStyle = srcFLow.mHorizontalStyle;
        this.mVerticalStyle = srcFLow.mVerticalStyle;
        this.mFirstHorizontalStyle = srcFLow.mFirstHorizontalStyle;
        this.mFirstVerticalStyle = srcFLow.mFirstVerticalStyle;
        this.mLastHorizontalStyle = srcFLow.mLastHorizontalStyle;
        this.mLastVerticalStyle = srcFLow.mLastVerticalStyle;
        this.mHorizontalBias = srcFLow.mHorizontalBias;
        this.mVerticalBias = srcFLow.mVerticalBias;
        this.mFirstHorizontalBias = srcFLow.mFirstHorizontalBias;
        this.mFirstVerticalBias = srcFLow.mFirstVerticalBias;
        this.mLastHorizontalBias = srcFLow.mLastHorizontalBias;
        this.mLastVerticalBias = srcFLow.mLastVerticalBias;
        this.mHorizontalGap = srcFLow.mHorizontalGap;
        this.mVerticalGap = srcFLow.mVerticalGap;
        this.mHorizontalAlign = srcFLow.mHorizontalAlign;
        this.mVerticalAlign = srcFLow.mVerticalAlign;
        this.mWrapMode = srcFLow.mWrapMode;
        this.mMaxElementsWrap = srcFLow.mMaxElementsWrap;
        this.mOrientation = srcFLow.mOrientation;
    }

    public void setOrientation(int value) {
        this.mOrientation = value;
    }

    public void setFirstHorizontalStyle(int value) {
        this.mFirstHorizontalStyle = value;
    }

    public void setFirstVerticalStyle(int value) {
        this.mFirstVerticalStyle = value;
    }

    public void setLastHorizontalStyle(int value) {
        this.mLastHorizontalStyle = value;
    }

    public void setLastVerticalStyle(int value) {
        this.mLastVerticalStyle = value;
    }

    public void setHorizontalStyle(int value) {
        this.mHorizontalStyle = value;
    }

    public void setVerticalStyle(int value) {
        this.mVerticalStyle = value;
    }

    public void setHorizontalBias(float value) {
        this.mHorizontalBias = value;
    }

    public void setVerticalBias(float value) {
        this.mVerticalBias = value;
    }

    public void setFirstHorizontalBias(float value) {
        this.mFirstHorizontalBias = value;
    }

    public void setFirstVerticalBias(float value) {
        this.mFirstVerticalBias = value;
    }

    public void setLastHorizontalBias(float value) {
        this.mLastHorizontalBias = value;
    }

    public void setLastVerticalBias(float value) {
        this.mLastVerticalBias = value;
    }

    public void setHorizontalAlign(int value) {
        this.mHorizontalAlign = value;
    }

    public void setVerticalAlign(int value) {
        this.mVerticalAlign = value;
    }

    public void setWrapMode(int value) {
        this.mWrapMode = value;
    }

    public void setHorizontalGap(int value) {
        this.mHorizontalGap = value;
    }

    public void setVerticalGap(int value) {
        this.mVerticalGap = value;
    }

    public void setMaxElementsWrap(int value) {
        this.mMaxElementsWrap = value;
    }

    public float getMaxElementsWrap() {
        return this.mMaxElementsWrap;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public int getWidgetWidth(ConstraintWidget widget, int max) {
        ConstraintWidget widget2;
        if (widget == null) {
            return 0;
        }
        if (widget.getHorizontalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
            widget2 = widget;
        } else {
            if (widget.mMatchConstraintDefaultWidth == 0) {
                return 0;
            }
            if (widget.mMatchConstraintDefaultWidth == 2) {
                int value = (int) (widget.mMatchConstraintPercentWidth * max);
                if (value != widget.getWidth()) {
                    widget.setMeasureRequested(true);
                    measure(widget, ConstraintWidget.DimensionBehaviour.FIXED, value, widget.getVerticalDimensionBehaviour(), widget.getHeight());
                }
                return value;
            }
            widget2 = widget;
            if (widget2.mMatchConstraintDefaultWidth == 1) {
                return widget2.getWidth();
            }
            if (widget2.mMatchConstraintDefaultWidth == 3) {
                return (int) ((widget2.getHeight() * widget2.mDimensionRatio) + 0.5f);
            }
        }
        return widget2.getWidth();
    }

    /* JADX INFO: Access modifiers changed from: private */
    public int getWidgetHeight(ConstraintWidget widget, int max) {
        ConstraintWidget widget2;
        if (widget == null) {
            return 0;
        }
        if (widget.getVerticalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
            widget2 = widget;
        } else {
            if (widget.mMatchConstraintDefaultHeight == 0) {
                return 0;
            }
            if (widget.mMatchConstraintDefaultHeight == 2) {
                int value = (int) (widget.mMatchConstraintPercentHeight * max);
                if (value != widget.getHeight()) {
                    widget.setMeasureRequested(true);
                    measure(widget, widget.getHorizontalDimensionBehaviour(), widget.getWidth(), ConstraintWidget.DimensionBehaviour.FIXED, value);
                }
                return value;
            }
            widget2 = widget;
            if (widget2.mMatchConstraintDefaultHeight == 1) {
                return widget2.getHeight();
            }
            if (widget2.mMatchConstraintDefaultHeight == 3) {
                return (int) ((widget2.getWidth() * widget2.mDimensionRatio) + 0.5f);
            }
        }
        return widget2.getHeight();
    }

    /* JADX WARN: Multi-variable type inference failed */
    @Override // androidx.constraintlayout.core.widgets.VirtualLayout
    public void measure(int widthMode, int widthSize, int heightMode, int heightSize) {
        int max;
        char c;
        ConstraintWidget[] widgets;
        int count;
        char c2;
        char c3 = 0;
        if (this.mWidgetsCount > 0 && !measureChildren()) {
            setMeasure(0, 0);
            needsCallbackFromSolver(false);
            return;
        }
        int paddingLeft = getPaddingLeft();
        int paddingRight = getPaddingRight();
        int paddingTop = getPaddingTop();
        int paddingBottom = getPaddingBottom();
        int[] measured = new int[2];
        int max2 = (widthSize - paddingLeft) - paddingRight;
        if (this.mOrientation != 1) {
            max = max2;
        } else {
            int max3 = (heightSize - paddingTop) - paddingBottom;
            max = max3;
        }
        int max4 = this.mOrientation;
        int i = this.mHorizontalStyle;
        if (max4 == 0) {
            if (i == -1) {
                this.mHorizontalStyle = 0;
            }
            if (this.mVerticalStyle == -1) {
                this.mVerticalStyle = 0;
            }
        } else {
            if (i == -1) {
                this.mHorizontalStyle = 0;
            }
            if (this.mVerticalStyle == -1) {
                this.mVerticalStyle = 0;
            }
        }
        ConstraintWidget[] widgets2 = this.mWidgets;
        int i2 = 0;
        int gone = 0;
        while (true) {
            int gone2 = this.mWidgetsCount;
            c = c3;
            if (i2 >= gone2) {
                break;
            }
            ConstraintWidget[] widgets3 = widgets2;
            if (this.mWidgets[i2].getVisibility() == 8) {
                gone++;
            }
            i2++;
            c3 = c;
            widgets2 = widgets3;
        }
        ConstraintWidget[] widgets4 = widgets2;
        int count2 = this.mWidgetsCount;
        if (gone <= 0) {
            widgets = widgets4;
            count = count2;
        } else {
            ConstraintWidget[] widgets5 = new ConstraintWidget[this.mWidgetsCount - gone];
            int j = 0;
            int i3 = 0;
            while (true) {
                int count3 = count2;
                if (i3 >= this.mWidgetsCount) {
                    break;
                }
                ConstraintWidget widget = this.mWidgets[i3];
                ConstraintWidget[] widgets6 = widgets5;
                if (widget.getVisibility() != 8) {
                    widgets6[j] = widget;
                    j++;
                }
                i3++;
                count2 = count3;
                widgets5 = widgets6;
            }
            ConstraintWidget[] widgets7 = widgets5;
            count = j;
            widgets = widgets7;
        }
        this.mDisplayedWidgets = widgets;
        this.mDisplayedWidgetsCount = count;
        switch (this.mWrapMode) {
            case 0:
                c2 = 1;
                measureNoWrap(widgets, count, this.mOrientation, max, measured);
                break;
            case 1:
                c2 = 1;
                measureChainWrap(widgets, count, this.mOrientation, max, measured);
                break;
            case 2:
                c2 = 1;
                measureAligned(widgets, count, this.mOrientation, max, measured);
                break;
            case 3:
                c2 = 1;
                measureChainWrap_new(widgets, count, this.mOrientation, max, measured);
                break;
            default:
                c2 = 1;
                break;
        }
        int width = measured[c] + paddingLeft + paddingRight;
        int height = measured[c2] + paddingTop + paddingBottom;
        int measuredWidth = 0;
        int measuredHeight = 0;
        if (widthMode == 1073741824) {
            measuredWidth = widthSize;
        } else if (widthMode == Integer.MIN_VALUE) {
            measuredWidth = Math.min(width, widthSize);
        } else if (widthMode == 0) {
            measuredWidth = width;
        }
        if (heightMode == 1073741824) {
            measuredHeight = heightSize;
        } else if (heightMode == Integer.MIN_VALUE) {
            measuredHeight = Math.min(height, heightSize);
        } else if (heightMode == 0) {
            measuredHeight = height;
        }
        setMeasure(measuredWidth, measuredHeight);
        setWidth(measuredWidth);
        setHeight(measuredHeight);
        needsCallbackFromSolver(this.mWidgetsCount > 0 ? c2 : c);
    }

    private class WidgetsList {
        private ConstraintAnchor mBottom;
        private ConstraintAnchor mLeft;
        private int mMax;
        private int mOrientation;
        private int mPaddingBottom;
        private int mPaddingLeft;
        private int mPaddingRight;
        private int mPaddingTop;
        private ConstraintAnchor mRight;
        private ConstraintAnchor mTop;
        private ConstraintWidget mBiggest = null;
        int mBiggestDimension = 0;
        private int mWidth = 0;
        private int mHeight = 0;
        private int mStartIndex = 0;
        private int mCount = 0;
        private int mNbMatchConstraintsWidgets = 0;

        WidgetsList(int orientation, ConstraintAnchor left, ConstraintAnchor top, ConstraintAnchor right, ConstraintAnchor bottom, int max) {
            this.mOrientation = 0;
            this.mPaddingLeft = 0;
            this.mPaddingTop = 0;
            this.mPaddingRight = 0;
            this.mPaddingBottom = 0;
            this.mMax = 0;
            this.mOrientation = orientation;
            this.mLeft = left;
            this.mTop = top;
            this.mRight = right;
            this.mBottom = bottom;
            this.mPaddingLeft = Flow.this.getPaddingLeft();
            this.mPaddingTop = Flow.this.getPaddingTop();
            this.mPaddingRight = Flow.this.getPaddingRight();
            this.mPaddingBottom = Flow.this.getPaddingBottom();
            this.mMax = max;
        }

        public void setup(int orientation, ConstraintAnchor left, ConstraintAnchor top, ConstraintAnchor right, ConstraintAnchor bottom, int paddingLeft, int paddingTop, int paddingRight, int paddingBottom, int max) {
            this.mOrientation = orientation;
            this.mLeft = left;
            this.mTop = top;
            this.mRight = right;
            this.mBottom = bottom;
            this.mPaddingLeft = paddingLeft;
            this.mPaddingTop = paddingTop;
            this.mPaddingRight = paddingRight;
            this.mPaddingBottom = paddingBottom;
            this.mMax = max;
        }

        public void clear() {
            this.mBiggestDimension = 0;
            this.mBiggest = null;
            this.mWidth = 0;
            this.mHeight = 0;
            this.mStartIndex = 0;
            this.mCount = 0;
            this.mNbMatchConstraintsWidgets = 0;
        }

        public void setStartIndex(int value) {
            this.mStartIndex = value;
        }

        public int getWidth() {
            int i = this.mOrientation;
            int i2 = this.mWidth;
            if (i == 0) {
                return i2 - Flow.this.mHorizontalGap;
            }
            return i2;
        }

        public int getHeight() {
            int i = this.mOrientation;
            int i2 = this.mHeight;
            if (i == 1) {
                return i2 - Flow.this.mVerticalGap;
            }
            return i2;
        }

        public void add(ConstraintWidget widget) {
            int i = this.mOrientation;
            Flow flow = Flow.this;
            if (i == 0) {
                int width = flow.getWidgetWidth(widget, this.mMax);
                if (widget.getHorizontalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    this.mNbMatchConstraintsWidgets++;
                    width = 0;
                }
                int gap = Flow.this.mHorizontalGap;
                if (widget.getVisibility() == 8) {
                    gap = 0;
                }
                this.mWidth += width + gap;
                int height = Flow.this.getWidgetHeight(widget, this.mMax);
                if (this.mBiggest == null || this.mBiggestDimension < height) {
                    this.mBiggest = widget;
                    this.mBiggestDimension = height;
                    this.mHeight = height;
                }
            } else {
                int width2 = flow.getWidgetWidth(widget, this.mMax);
                int height2 = Flow.this.getWidgetHeight(widget, this.mMax);
                if (widget.getVerticalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    this.mNbMatchConstraintsWidgets++;
                    height2 = 0;
                }
                int gap2 = Flow.this.mVerticalGap;
                if (widget.getVisibility() == 8) {
                    gap2 = 0;
                }
                this.mHeight += height2 + gap2;
                if (this.mBiggest == null || this.mBiggestDimension < width2) {
                    this.mBiggest = widget;
                    this.mBiggestDimension = width2;
                    this.mWidth = width2;
                }
            }
            this.mCount++;
        }

        public void createConstraints(boolean isInRtl, int chainIndex, boolean isLastChain) {
            int count = this.mCount;
            for (int i = 0; i < count && this.mStartIndex + i < Flow.this.mDisplayedWidgetsCount; i++) {
                ConstraintWidget widget = Flow.this.mDisplayedWidgets[this.mStartIndex + i];
                if (widget != null) {
                    widget.resetAnchors();
                }
            }
            if (count == 0 || this.mBiggest == null) {
                return;
            }
            boolean singleChain = isLastChain && chainIndex == 0;
            int firstVisible = -1;
            int lastVisible = -1;
            for (int i2 = 0; i2 < count; i2++) {
                int index = i2;
                if (isInRtl) {
                    index = (count - 1) - i2;
                }
                if (this.mStartIndex + index >= Flow.this.mDisplayedWidgetsCount) {
                    break;
                }
                ConstraintWidget widget2 = Flow.this.mDisplayedWidgets[this.mStartIndex + index];
                if (widget2 != null && widget2.getVisibility() == 0) {
                    if (firstVisible == -1) {
                        firstVisible = i2;
                    }
                    lastVisible = i2;
                }
            }
            ConstraintWidget previous = null;
            if (this.mOrientation == 0) {
                ConstraintWidget verticalWidget = this.mBiggest;
                verticalWidget.setVerticalChainStyle(Flow.this.mVerticalStyle);
                int padding = this.mPaddingTop;
                if (chainIndex > 0) {
                    padding += Flow.this.mVerticalGap;
                }
                verticalWidget.mTop.connect(this.mTop, padding);
                if (isLastChain) {
                    verticalWidget.mBottom.connect(this.mBottom, this.mPaddingBottom);
                }
                if (chainIndex > 0) {
                    ConstraintAnchor bottom = this.mTop.mOwner.mBottom;
                    bottom.connect(verticalWidget.mTop, 0);
                }
                ConstraintWidget baselineVerticalWidget = verticalWidget;
                if (Flow.this.mVerticalAlign == 3 && !verticalWidget.hasBaseline()) {
                    for (int i3 = 0; i3 < count; i3++) {
                        int index2 = i3;
                        if (isInRtl) {
                            index2 = (count - 1) - i3;
                        }
                        if (this.mStartIndex + index2 >= Flow.this.mDisplayedWidgetsCount) {
                            break;
                        }
                        ConstraintWidget widget3 = Flow.this.mDisplayedWidgets[this.mStartIndex + index2];
                        if (widget3.hasBaseline()) {
                            baselineVerticalWidget = widget3;
                            break;
                        }
                    }
                }
                for (int i4 = 0; i4 < count; i4++) {
                    int index3 = i4;
                    if (isInRtl) {
                        index3 = (count - 1) - i4;
                    }
                    if (this.mStartIndex + index3 < Flow.this.mDisplayedWidgetsCount) {
                        ConstraintWidget widget4 = Flow.this.mDisplayedWidgets[this.mStartIndex + index3];
                        if (widget4 != null) {
                            if (i4 == 0) {
                                widget4.connect(widget4.mLeft, this.mLeft, this.mPaddingLeft);
                            }
                            if (index3 == 0) {
                                int style = Flow.this.mHorizontalStyle;
                                float bias = Flow.this.mHorizontalBias;
                                if (isInRtl) {
                                    bias = 1.0f - bias;
                                }
                                if (this.mStartIndex == 0 && Flow.this.mFirstHorizontalStyle != -1) {
                                    style = Flow.this.mFirstHorizontalStyle;
                                    float f = Flow.this.mFirstHorizontalBias;
                                    if (isInRtl) {
                                        f = 1.0f - f;
                                    }
                                    bias = f;
                                } else if (isLastChain && Flow.this.mLastHorizontalStyle != -1) {
                                    style = Flow.this.mLastHorizontalStyle;
                                    float f2 = Flow.this.mLastHorizontalBias;
                                    if (isInRtl) {
                                        f2 = 1.0f - f2;
                                    }
                                    bias = f2;
                                }
                                widget4.setHorizontalChainStyle(style);
                                widget4.setHorizontalBiasPercent(bias);
                            }
                            if (i4 == count - 1) {
                                widget4.connect(widget4.mRight, this.mRight, this.mPaddingRight);
                            }
                            if (previous != null) {
                                widget4.mLeft.connect(previous.mRight, Flow.this.mHorizontalGap);
                                if (i4 == firstVisible) {
                                    widget4.mLeft.setGoneMargin(this.mPaddingLeft);
                                }
                                previous.mRight.connect(widget4.mLeft, 0);
                                if (i4 == lastVisible + 1) {
                                    previous.mRight.setGoneMargin(this.mPaddingRight);
                                }
                            }
                            if (widget4 != verticalWidget) {
                                if (Flow.this.mVerticalAlign == 3 && baselineVerticalWidget.hasBaseline() && widget4 != baselineVerticalWidget && widget4.hasBaseline()) {
                                    widget4.mBaseline.connect(baselineVerticalWidget.mBaseline, 0);
                                } else {
                                    switch (Flow.this.mVerticalAlign) {
                                        case 0:
                                            widget4.mTop.connect(verticalWidget.mTop, 0);
                                            break;
                                        case 1:
                                            widget4.mBottom.connect(verticalWidget.mBottom, 0);
                                            break;
                                        default:
                                            if (singleChain) {
                                                widget4.mTop.connect(this.mTop, this.mPaddingTop);
                                                widget4.mBottom.connect(this.mBottom, this.mPaddingBottom);
                                            } else {
                                                widget4.mTop.connect(verticalWidget.mTop, 0);
                                                widget4.mBottom.connect(verticalWidget.mBottom, 0);
                                            }
                                            break;
                                    }
                                }
                            }
                            previous = widget4;
                        }
                    } else {
                        return;
                    }
                }
                return;
            }
            ConstraintWidget horizontalWidget = this.mBiggest;
            horizontalWidget.setHorizontalChainStyle(Flow.this.mHorizontalStyle);
            int padding2 = this.mPaddingLeft;
            if (chainIndex > 0) {
                padding2 += Flow.this.mHorizontalGap;
            }
            if (isInRtl) {
                horizontalWidget.mRight.connect(this.mRight, padding2);
                if (isLastChain) {
                    horizontalWidget.mLeft.connect(this.mLeft, this.mPaddingRight);
                }
                if (chainIndex > 0) {
                    ConstraintAnchor left = this.mRight.mOwner.mLeft;
                    left.connect(horizontalWidget.mRight, 0);
                }
            } else {
                horizontalWidget.mLeft.connect(this.mLeft, padding2);
                if (isLastChain) {
                    horizontalWidget.mRight.connect(this.mRight, this.mPaddingRight);
                }
                if (chainIndex > 0) {
                    ConstraintAnchor right = this.mLeft.mOwner.mRight;
                    right.connect(horizontalWidget.mLeft, 0);
                }
            }
            for (int i5 = 0; i5 < count && this.mStartIndex + i5 < Flow.this.mDisplayedWidgetsCount; i5++) {
                ConstraintWidget widget5 = Flow.this.mDisplayedWidgets[this.mStartIndex + i5];
                if (widget5 != null) {
                    if (i5 == 0) {
                        widget5.connect(widget5.mTop, this.mTop, this.mPaddingTop);
                        int style2 = Flow.this.mVerticalStyle;
                        float bias2 = Flow.this.mVerticalBias;
                        if (this.mStartIndex == 0 && Flow.this.mFirstVerticalStyle != -1) {
                            style2 = Flow.this.mFirstVerticalStyle;
                            bias2 = Flow.this.mFirstVerticalBias;
                        } else if (isLastChain && Flow.this.mLastVerticalStyle != -1) {
                            style2 = Flow.this.mLastVerticalStyle;
                            bias2 = Flow.this.mLastVerticalBias;
                        }
                        widget5.setVerticalChainStyle(style2);
                        widget5.setVerticalBiasPercent(bias2);
                    }
                    if (i5 == count - 1) {
                        widget5.connect(widget5.mBottom, this.mBottom, this.mPaddingBottom);
                    }
                    if (previous != null) {
                        widget5.mTop.connect(previous.mBottom, Flow.this.mVerticalGap);
                        if (i5 == firstVisible) {
                            widget5.mTop.setGoneMargin(this.mPaddingTop);
                        }
                        previous.mBottom.connect(widget5.mTop, 0);
                        if (i5 == lastVisible + 1) {
                            previous.mBottom.setGoneMargin(this.mPaddingBottom);
                        }
                    }
                    if (widget5 != horizontalWidget) {
                        Flow flow = Flow.this;
                        if (isInRtl) {
                            switch (flow.mHorizontalAlign) {
                                case 0:
                                    widget5.mRight.connect(horizontalWidget.mRight, 0);
                                    break;
                                case 1:
                                    widget5.mLeft.connect(horizontalWidget.mLeft, 0);
                                    break;
                                case 2:
                                    widget5.mLeft.connect(horizontalWidget.mLeft, 0);
                                    widget5.mRight.connect(horizontalWidget.mRight, 0);
                                    break;
                            }
                        } else {
                            switch (flow.mHorizontalAlign) {
                                case 0:
                                    widget5.mLeft.connect(horizontalWidget.mLeft, 0);
                                    break;
                                case 1:
                                    widget5.mRight.connect(horizontalWidget.mRight, 0);
                                    break;
                                case 2:
                                    if (singleChain) {
                                        widget5.mLeft.connect(this.mLeft, this.mPaddingLeft);
                                        widget5.mRight.connect(this.mRight, this.mPaddingRight);
                                    } else {
                                        widget5.mLeft.connect(horizontalWidget.mLeft, 0);
                                        widget5.mRight.connect(horizontalWidget.mRight, 0);
                                    }
                                    break;
                            }
                        }
                    }
                    previous = widget5;
                }
            }
        }

        public void measureMatchConstraints(int availableSpace) {
            if (this.mNbMatchConstraintsWidgets == 0) {
                return;
            }
            int count = this.mCount;
            int widgetSize = availableSpace / this.mNbMatchConstraintsWidgets;
            for (int i = 0; i < count && this.mStartIndex + i < Flow.this.mDisplayedWidgetsCount; i++) {
                ConstraintWidget widget = Flow.this.mDisplayedWidgets[this.mStartIndex + i];
                if (this.mOrientation == 0) {
                    if (widget != null && widget.getHorizontalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT && widget.mMatchConstraintDefaultWidth == 0) {
                        Flow.this.measure(widget, ConstraintWidget.DimensionBehaviour.FIXED, widgetSize, widget.getVerticalDimensionBehaviour(), widget.getHeight());
                    }
                } else if (widget != null && widget.getVerticalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT && widget.mMatchConstraintDefaultHeight == 0) {
                    Flow flow = Flow.this;
                    ConstraintWidget.DimensionBehaviour horizontalDimensionBehaviour = widget.getHorizontalDimensionBehaviour();
                    int widgetSize2 = widgetSize;
                    int widgetSize3 = widget.getWidth();
                    flow.measure(widget, horizontalDimensionBehaviour, widgetSize3, ConstraintWidget.DimensionBehaviour.FIXED, widgetSize2);
                    widgetSize = widgetSize2;
                }
            }
            recomputeDimensions();
        }

        private void recomputeDimensions() {
            this.mWidth = 0;
            this.mHeight = 0;
            this.mBiggest = null;
            this.mBiggestDimension = 0;
            int count = this.mCount;
            for (int i = 0; i < count && this.mStartIndex + i < Flow.this.mDisplayedWidgetsCount; i++) {
                ConstraintWidget widget = Flow.this.mDisplayedWidgets[this.mStartIndex + i];
                if (this.mOrientation != 0) {
                    int width = Flow.this.getWidgetWidth(widget, this.mMax);
                    int height = Flow.this.getWidgetHeight(widget, this.mMax);
                    int gap = Flow.this.mVerticalGap;
                    if (widget.getVisibility() == 8) {
                        gap = 0;
                    }
                    this.mHeight += height + gap;
                    if (this.mBiggest == null || this.mBiggestDimension < width) {
                        this.mBiggest = widget;
                        this.mBiggestDimension = width;
                        this.mWidth = width;
                    }
                } else {
                    int width2 = widget.getWidth();
                    int gap2 = Flow.this.mHorizontalGap;
                    if (widget.getVisibility() == 8) {
                        gap2 = 0;
                    }
                    this.mWidth += width2 + gap2;
                    int height2 = Flow.this.getWidgetHeight(widget, this.mMax);
                    if (this.mBiggest == null || this.mBiggestDimension < height2) {
                        this.mBiggest = widget;
                        this.mBiggestDimension = height2;
                        this.mHeight = height2;
                    }
                }
            }
        }
    }

    private void measureChainWrap(ConstraintWidget[] widgets, int count, int orientation, int max, int[] measured) {
        WidgetsList list;
        int nbMatchConstraintsWidgets;
        boolean doWrap;
        int nbMatchConstraintsWidgets2;
        boolean doWrap2;
        if (count == 0) {
            return;
        }
        this.mChainList.clear();
        int i = max;
        WidgetsList list2 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
        this.mChainList.add(list2);
        int nbMatchConstraintsWidgets3 = 0;
        if (orientation == 0) {
            int width = 0;
            WidgetsList list3 = list2;
            int i2 = 0;
            while (i2 < count) {
                ConstraintWidget widget = widgets[i2];
                int w = getWidgetWidth(widget, i);
                if (widget.getHorizontalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    nbMatchConstraintsWidgets2 = nbMatchConstraintsWidgets3;
                } else {
                    nbMatchConstraintsWidgets2 = nbMatchConstraintsWidgets3 + 1;
                }
                boolean doWrap3 = (width == i || (this.mHorizontalGap + width) + w > i) && list3.mBiggest != null;
                if (!doWrap3 && i2 > 0 && this.mMaxElementsWrap > 0 && i2 % this.mMaxElementsWrap == 0) {
                    doWrap2 = true;
                } else {
                    doWrap2 = doWrap3;
                }
                if (doWrap2) {
                    WidgetsList list4 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
                    list4.setStartIndex(i2);
                    this.mChainList.add(list4);
                    list3 = list4;
                    width = w;
                } else if (i2 > 0) {
                    width += this.mHorizontalGap + w;
                } else {
                    width = w;
                }
                list3.add(widget);
                i2++;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets2;
            }
            list = list3;
        } else {
            int height = 0;
            WidgetsList list5 = list2;
            int i3 = 0;
            while (i3 < count) {
                ConstraintWidget widget2 = widgets[i3];
                int h = getWidgetHeight(widget2, i);
                if (widget2.getVerticalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    nbMatchConstraintsWidgets = nbMatchConstraintsWidgets3;
                } else {
                    nbMatchConstraintsWidgets = nbMatchConstraintsWidgets3 + 1;
                }
                boolean doWrap4 = (height == i || (this.mVerticalGap + height) + h > i) && list5.mBiggest != null;
                if (!doWrap4 && i3 > 0 && this.mMaxElementsWrap > 0 && i3 % this.mMaxElementsWrap == 0) {
                    doWrap = true;
                } else {
                    doWrap = doWrap4;
                }
                if (doWrap) {
                    WidgetsList list6 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
                    list6.setStartIndex(i3);
                    this.mChainList.add(list6);
                    list5 = list6;
                    height = h;
                } else if (i3 > 0) {
                    height += this.mVerticalGap + h;
                } else {
                    height = h;
                }
                list5.add(widget2);
                i3++;
                i = max;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets;
            }
            list = list5;
        }
        int listCount = this.mChainList.size();
        ConstraintAnchor left = this.mLeft;
        ConstraintAnchor top = this.mTop;
        ConstraintAnchor right = this.mRight;
        ConstraintAnchor bottom = this.mBottom;
        int paddingLeft = getPaddingLeft();
        int paddingTop = getPaddingTop();
        int paddingRight = getPaddingRight();
        int paddingBottom = getPaddingBottom();
        boolean needInternalMeasure = getHorizontalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.WRAP_CONTENT || getVerticalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
        if (nbMatchConstraintsWidgets3 > 0 && needInternalMeasure) {
            int i4 = 0;
            while (i4 < listCount) {
                boolean needInternalMeasure2 = needInternalMeasure;
                WidgetsList current = this.mChainList.get(i4);
                if (orientation == 0) {
                    current.measureMatchConstraints(max - current.getWidth());
                } else {
                    current.measureMatchConstraints(max - current.getHeight());
                }
                i4++;
                needInternalMeasure = needInternalMeasure2;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets3;
            }
        }
        int paddingLeft2 = paddingLeft;
        int paddingTop2 = paddingTop;
        int paddingRight2 = paddingRight;
        int paddingBottom2 = paddingBottom;
        int maxWidth = 0;
        ConstraintAnchor left2 = left;
        ConstraintAnchor top2 = top;
        ConstraintAnchor right2 = right;
        int maxHeight = 0;
        ConstraintAnchor bottom2 = bottom;
        for (int i5 = 0; i5 < listCount; i5++) {
            WidgetsList current2 = this.mChainList.get(i5);
            if (orientation == 0) {
                if (i5 < listCount - 1) {
                    WidgetsList next = this.mChainList.get(i5 + 1);
                    ConstraintAnchor bottom3 = next.mBiggest.mTop;
                    paddingBottom2 = 0;
                    bottom2 = bottom3;
                } else {
                    ConstraintAnchor bottom4 = this.mBottom;
                    paddingBottom2 = getPaddingBottom();
                    bottom2 = bottom4;
                }
                ConstraintAnchor currentBottom = current2.mBiggest.mBottom;
                current2.setup(orientation, left2, top2, right2, bottom2, paddingLeft2, paddingTop2, paddingRight2, paddingBottom2, max);
                maxWidth = Math.max(maxWidth, current2.getWidth());
                maxHeight += current2.getHeight();
                if (i5 > 0) {
                    maxHeight += this.mVerticalGap;
                }
                top2 = currentBottom;
                paddingTop2 = 0;
            } else {
                if (i5 < listCount - 1) {
                    WidgetsList next2 = this.mChainList.get(i5 + 1);
                    ConstraintAnchor right3 = next2.mBiggest.mLeft;
                    paddingRight2 = 0;
                    right2 = right3;
                } else {
                    ConstraintAnchor right4 = this.mRight;
                    paddingRight2 = getPaddingRight();
                    right2 = right4;
                }
                ConstraintAnchor currentRight = current2.mBiggest.mRight;
                current2.setup(orientation, left2, top2, right2, bottom2, paddingLeft2, paddingTop2, paddingRight2, paddingBottom2, max);
                maxWidth += current2.getWidth();
                maxHeight = Math.max(maxHeight, current2.getHeight());
                if (i5 <= 0) {
                    left2 = currentRight;
                    paddingLeft2 = 0;
                } else {
                    maxWidth += this.mHorizontalGap;
                    left2 = currentRight;
                    paddingLeft2 = 0;
                }
            }
        }
        measured[0] = maxWidth;
        measured[1] = maxHeight;
    }

    private void measureChainWrap_new(ConstraintWidget[] widgets, int count, int orientation, int max, int[] measured) {
        WidgetsList list;
        int nbMatchConstraintsWidgets;
        boolean doWrap;
        int nbMatchConstraintsWidgets2;
        boolean doWrap2;
        if (count == 0) {
            return;
        }
        this.mChainList.clear();
        int i = max;
        WidgetsList list2 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
        this.mChainList.add(list2);
        int nbMatchConstraintsWidgets3 = 0;
        if (orientation == 0) {
            int width = 0;
            int col = 0;
            WidgetsList list3 = list2;
            int i2 = 0;
            while (i2 < count) {
                col++;
                ConstraintWidget widget = widgets[i2];
                int w = getWidgetWidth(widget, i);
                if (widget.getHorizontalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    nbMatchConstraintsWidgets2 = nbMatchConstraintsWidgets3;
                } else {
                    nbMatchConstraintsWidgets2 = nbMatchConstraintsWidgets3 + 1;
                }
                boolean doWrap3 = (width == i || (this.mHorizontalGap + width) + w > i) && list3.mBiggest != null;
                if (!doWrap3 && i2 > 0 && this.mMaxElementsWrap > 0 && col > this.mMaxElementsWrap) {
                    doWrap2 = true;
                } else {
                    doWrap2 = doWrap3;
                }
                if (doWrap2) {
                    WidgetsList list4 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
                    list4.setStartIndex(i2);
                    this.mChainList.add(list4);
                    list3 = list4;
                    col = 1;
                    width = w;
                } else if (i2 > 0) {
                    width += this.mHorizontalGap + w;
                } else {
                    width = w;
                }
                list3.add(widget);
                i2++;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets2;
            }
            list = list3;
        } else {
            int height = 0;
            int row = 0;
            WidgetsList list5 = list2;
            int i3 = 0;
            while (i3 < count) {
                row++;
                ConstraintWidget widget2 = widgets[i3];
                int h = getWidgetHeight(widget2, i);
                if (widget2.getVerticalDimensionBehaviour() != ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT) {
                    nbMatchConstraintsWidgets = nbMatchConstraintsWidgets3;
                } else {
                    nbMatchConstraintsWidgets = nbMatchConstraintsWidgets3 + 1;
                }
                boolean doWrap4 = (height == i || (this.mVerticalGap + height) + h > i) && list5.mBiggest != null;
                if (!doWrap4 && i3 > 0 && this.mMaxElementsWrap > 0 && row > this.mMaxElementsWrap) {
                    doWrap = true;
                } else {
                    doWrap = doWrap4;
                }
                if (doWrap) {
                    WidgetsList list6 = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, i);
                    list6.setStartIndex(i3);
                    this.mChainList.add(list6);
                    list5 = list6;
                    row = 1;
                    height = h;
                } else if (i3 > 0) {
                    height += this.mVerticalGap + h;
                } else {
                    height = h;
                }
                list5.add(widget2);
                i3++;
                i = max;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets;
            }
            list = list5;
        }
        int listCount = this.mChainList.size();
        ConstraintAnchor left = this.mLeft;
        ConstraintAnchor top = this.mTop;
        ConstraintAnchor right = this.mRight;
        ConstraintAnchor bottom = this.mBottom;
        int paddingLeft = getPaddingLeft();
        int paddingTop = getPaddingTop();
        int paddingRight = getPaddingRight();
        int paddingBottom = getPaddingBottom();
        boolean needInternalMeasure = getHorizontalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.WRAP_CONTENT || getVerticalDimensionBehaviour() == ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
        if (nbMatchConstraintsWidgets3 > 0 && needInternalMeasure) {
            int i4 = 0;
            while (i4 < listCount) {
                boolean needInternalMeasure2 = needInternalMeasure;
                WidgetsList current = this.mChainList.get(i4);
                if (orientation == 0) {
                    current.measureMatchConstraints(max - current.getWidth());
                } else {
                    current.measureMatchConstraints(max - current.getHeight());
                }
                i4++;
                needInternalMeasure = needInternalMeasure2;
                nbMatchConstraintsWidgets3 = nbMatchConstraintsWidgets3;
            }
        }
        int paddingLeft2 = paddingLeft;
        int paddingTop2 = paddingTop;
        int paddingRight2 = paddingRight;
        int paddingBottom2 = paddingBottom;
        int maxWidth = 0;
        ConstraintAnchor left2 = left;
        ConstraintAnchor top2 = top;
        ConstraintAnchor right2 = right;
        int maxHeight = 0;
        ConstraintAnchor bottom2 = bottom;
        for (int i5 = 0; i5 < listCount; i5++) {
            WidgetsList current2 = this.mChainList.get(i5);
            if (orientation == 0) {
                if (i5 < listCount - 1) {
                    WidgetsList next = this.mChainList.get(i5 + 1);
                    ConstraintAnchor bottom3 = next.mBiggest.mTop;
                    paddingBottom2 = 0;
                    bottom2 = bottom3;
                } else {
                    ConstraintAnchor bottom4 = this.mBottom;
                    paddingBottom2 = getPaddingBottom();
                    bottom2 = bottom4;
                }
                ConstraintAnchor currentBottom = current2.mBiggest.mBottom;
                current2.setup(orientation, left2, top2, right2, bottom2, paddingLeft2, paddingTop2, paddingRight2, paddingBottom2, max);
                maxWidth = Math.max(maxWidth, current2.getWidth());
                maxHeight += current2.getHeight();
                if (i5 > 0) {
                    maxHeight += this.mVerticalGap;
                }
                top2 = currentBottom;
                paddingTop2 = 0;
            } else {
                if (i5 < listCount - 1) {
                    WidgetsList next2 = this.mChainList.get(i5 + 1);
                    ConstraintAnchor right3 = next2.mBiggest.mLeft;
                    paddingRight2 = 0;
                    right2 = right3;
                } else {
                    ConstraintAnchor right4 = this.mRight;
                    paddingRight2 = getPaddingRight();
                    right2 = right4;
                }
                ConstraintAnchor currentRight = current2.mBiggest.mRight;
                current2.setup(orientation, left2, top2, right2, bottom2, paddingLeft2, paddingTop2, paddingRight2, paddingBottom2, max);
                maxWidth += current2.getWidth();
                maxHeight = Math.max(maxHeight, current2.getHeight());
                if (i5 <= 0) {
                    left2 = currentRight;
                    paddingLeft2 = 0;
                } else {
                    maxWidth += this.mHorizontalGap;
                    left2 = currentRight;
                    paddingLeft2 = 0;
                }
            }
        }
        measured[0] = maxWidth;
        measured[1] = maxHeight;
    }

    private void measureNoWrap(ConstraintWidget[] widgets, int count, int orientation, int max, int[] measured) {
        WidgetsList list;
        if (count == 0) {
            return;
        }
        if (this.mChainList.size() == 0) {
            list = new WidgetsList(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, max);
            this.mChainList.add(list);
        } else {
            WidgetsList list2 = this.mChainList.get(0);
            list2.clear();
            list2.setup(orientation, this.mLeft, this.mTop, this.mRight, this.mBottom, getPaddingLeft(), getPaddingTop(), getPaddingRight(), getPaddingBottom(), max);
            list = list2;
        }
        for (int i = 0; i < count; i++) {
            ConstraintWidget widget = widgets[i];
            list.add(widget);
        }
        int i2 = list.getWidth();
        measured[0] = i2;
        measured[1] = list.getHeight();
    }

    private void measureAligned(ConstraintWidget[] widgets, int count, int orientation, int max, int[] measured) {
        ConstraintWidget widget;
        boolean done = false;
        int rows = 0;
        int cols = 0;
        if (orientation == 0) {
            cols = this.mMaxElementsWrap;
            if (cols <= 0) {
                int w = 0;
                cols = 0;
                for (int i = 0; i < count; i++) {
                    if (i > 0) {
                        w += this.mHorizontalGap;
                    }
                    ConstraintWidget widget2 = widgets[i];
                    if (widget2 != null) {
                        w += getWidgetWidth(widget2, max);
                        if (w > max) {
                            break;
                        } else {
                            cols++;
                        }
                    }
                }
            }
        } else {
            rows = this.mMaxElementsWrap;
            if (rows <= 0) {
                int h = 0;
                rows = 0;
                for (int i2 = 0; i2 < count; i2++) {
                    if (i2 > 0) {
                        h += this.mVerticalGap;
                    }
                    ConstraintWidget widget3 = widgets[i2];
                    if (widget3 != null) {
                        h += getWidgetHeight(widget3, max);
                        if (h > max) {
                            break;
                        } else {
                            rows++;
                        }
                    }
                }
            }
        }
        if (this.mAlignedDimensions == null) {
            this.mAlignedDimensions = new int[2];
        }
        if ((rows == 0 && orientation == 1) || (cols == 0 && orientation == 0)) {
            done = true;
        }
        while (!done) {
            if (orientation == 0) {
                rows = (int) Math.ceil(count / cols);
            } else {
                cols = (int) Math.ceil(count / rows);
            }
            if (this.mAlignedBiggestElementsInCols == null || this.mAlignedBiggestElementsInCols.length < cols) {
                this.mAlignedBiggestElementsInCols = new ConstraintWidget[cols];
            } else {
                Arrays.fill(this.mAlignedBiggestElementsInCols, (Object) null);
            }
            if (this.mAlignedBiggestElementsInRows == null || this.mAlignedBiggestElementsInRows.length < rows) {
                this.mAlignedBiggestElementsInRows = new ConstraintWidget[rows];
            } else {
                Arrays.fill(this.mAlignedBiggestElementsInRows, (Object) null);
            }
            for (int i3 = 0; i3 < cols; i3++) {
                for (int j = 0; j < rows; j++) {
                    int index = (j * cols) + i3;
                    if (orientation == 1) {
                        index = (i3 * rows) + j;
                    }
                    if (index < widgets.length && (widget = widgets[index]) != null) {
                        int w2 = getWidgetWidth(widget, max);
                        if (this.mAlignedBiggestElementsInCols[i3] == null || this.mAlignedBiggestElementsInCols[i3].getWidth() < w2) {
                            this.mAlignedBiggestElementsInCols[i3] = widget;
                        }
                        int h2 = getWidgetHeight(widget, max);
                        if (this.mAlignedBiggestElementsInRows[j] == null || this.mAlignedBiggestElementsInRows[j].getHeight() < h2) {
                            this.mAlignedBiggestElementsInRows[j] = widget;
                        }
                    }
                }
            }
            int w3 = 0;
            for (int i4 = 0; i4 < cols; i4++) {
                ConstraintWidget widget4 = this.mAlignedBiggestElementsInCols[i4];
                if (widget4 != null) {
                    if (i4 > 0) {
                        w3 += this.mHorizontalGap;
                    }
                    w3 += getWidgetWidth(widget4, max);
                }
            }
            int h3 = 0;
            for (int j2 = 0; j2 < rows; j2++) {
                ConstraintWidget widget5 = this.mAlignedBiggestElementsInRows[j2];
                if (widget5 != null) {
                    if (j2 > 0) {
                        h3 += this.mVerticalGap;
                    }
                    h3 += getWidgetHeight(widget5, max);
                }
            }
            measured[0] = w3;
            measured[1] = h3;
            if (orientation == 0) {
                if (w3 > max) {
                    if (cols > 1) {
                        cols--;
                    } else {
                        done = true;
                    }
                } else {
                    done = true;
                }
            } else if (h3 > max) {
                if (rows > 1) {
                    rows--;
                } else {
                    done = true;
                }
            } else {
                done = true;
            }
        }
        this.mAlignedDimensions[0] = cols;
        this.mAlignedDimensions[1] = rows;
    }

    private void createAlignedConstraints(boolean isInRtl) {
        ConstraintWidget widget;
        if (this.mAlignedDimensions == null || this.mAlignedBiggestElementsInCols == null || this.mAlignedBiggestElementsInRows == null) {
            return;
        }
        for (int i = 0; i < this.mDisplayedWidgetsCount; i++) {
            this.mDisplayedWidgets[i].resetAnchors();
        }
        int cols = this.mAlignedDimensions[0];
        int rows = this.mAlignedDimensions[1];
        ConstraintWidget previous = null;
        float horizontalBias = this.mHorizontalBias;
        for (int i2 = 0; i2 < cols; i2++) {
            int index = i2;
            if (isInRtl) {
                index = (cols - i2) - 1;
                horizontalBias = 1.0f - this.mHorizontalBias;
            }
            ConstraintWidget widget2 = this.mAlignedBiggestElementsInCols[index];
            if (widget2 != null && widget2.getVisibility() != 8) {
                if (i2 == 0) {
                    widget2.connect(widget2.mLeft, this.mLeft, getPaddingLeft());
                    widget2.setHorizontalChainStyle(this.mHorizontalStyle);
                    widget2.setHorizontalBiasPercent(horizontalBias);
                }
                if (i2 == cols - 1) {
                    widget2.connect(widget2.mRight, this.mRight, getPaddingRight());
                }
                if (i2 > 0 && previous != null) {
                    widget2.connect(widget2.mLeft, previous.mRight, this.mHorizontalGap);
                    previous.connect(previous.mRight, widget2.mLeft, 0);
                }
                previous = widget2;
            }
        }
        for (int j = 0; j < rows; j++) {
            ConstraintWidget widget3 = this.mAlignedBiggestElementsInRows[j];
            if (widget3 != null && widget3.getVisibility() != 8) {
                if (j == 0) {
                    widget3.connect(widget3.mTop, this.mTop, getPaddingTop());
                    widget3.setVerticalChainStyle(this.mVerticalStyle);
                    widget3.setVerticalBiasPercent(this.mVerticalBias);
                }
                if (j == rows - 1) {
                    widget3.connect(widget3.mBottom, this.mBottom, getPaddingBottom());
                }
                if (j > 0 && previous != null) {
                    widget3.connect(widget3.mTop, previous.mBottom, this.mVerticalGap);
                    previous.connect(previous.mBottom, widget3.mTop, 0);
                }
                previous = widget3;
            }
        }
        for (int i3 = 0; i3 < cols; i3++) {
            for (int j2 = 0; j2 < rows; j2++) {
                int index2 = (j2 * cols) + i3;
                if (this.mOrientation == 1) {
                    index2 = (i3 * rows) + j2;
                }
                if (index2 < this.mDisplayedWidgets.length && (widget = this.mDisplayedWidgets[index2]) != null && widget.getVisibility() != 8) {
                    ConstraintWidget biggestInCol = this.mAlignedBiggestElementsInCols[i3];
                    ConstraintWidget biggestInRow = this.mAlignedBiggestElementsInRows[j2];
                    if (widget != biggestInCol) {
                        widget.connect(widget.mLeft, biggestInCol.mLeft, 0);
                        widget.connect(widget.mRight, biggestInCol.mRight, 0);
                    }
                    if (widget != biggestInRow) {
                        widget.connect(widget.mTop, biggestInRow.mTop, 0);
                        widget.connect(widget.mBottom, biggestInRow.mBottom, 0);
                    }
                }
            }
        }
    }

    @Override // androidx.constraintlayout.core.widgets.ConstraintWidget
    public void addToSolver(LinearSystem system, boolean optimize) {
        super.addToSolver(system, optimize);
        boolean isInRtl = getParent() != null && ((ConstraintWidgetContainer) getParent()).isRtl();
        switch (this.mWrapMode) {
            case 0:
                if (this.mChainList.size() > 0) {
                    WidgetsList list = this.mChainList.get(0);
                    list.createConstraints(isInRtl, 0, true);
                }
                break;
            case 1:
                int count = this.mChainList.size();
                int i = 0;
                while (i < count) {
                    WidgetsList list2 = this.mChainList.get(i);
                    list2.createConstraints(isInRtl, i, i == count + (-1));
                    i++;
                }
                break;
            case 2:
                createAlignedConstraints(isInRtl);
                break;
            case 3:
                int count2 = this.mChainList.size();
                int i2 = 0;
                while (i2 < count2) {
                    WidgetsList list3 = this.mChainList.get(i2);
                    list3.createConstraints(isInRtl, i2, i2 == count2 + (-1));
                    i2++;
                }
                break;
        }
        needsCallbackFromSolver(false);
    }
}
