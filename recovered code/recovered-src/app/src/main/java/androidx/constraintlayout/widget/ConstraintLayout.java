package androidx.constraintlayout.widget;

import android.content.Context;
import android.content.res.Resources;
import android.content.res.TypedArray;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.util.AttributeSet;
import android.util.Log;
import android.util.SparseArray;
import android.util.SparseIntArray;
import android.view.View;
import android.view.ViewGroup;
import androidx.constraintlayout.core.Metrics;
import androidx.constraintlayout.core.widgets.ConstraintAnchor;
import androidx.constraintlayout.core.widgets.ConstraintWidget;
import androidx.constraintlayout.core.widgets.ConstraintWidgetContainer;
import androidx.constraintlayout.core.widgets.Optimizer;
import androidx.constraintlayout.core.widgets.analyzer.BasicMeasure;
import androidx.core.internal.view.SupportMenu;
import androidx.core.view.ViewCompat;
import java.util.ArrayList;
import java.util.HashMap;

/* JADX INFO: loaded from: classes.dex */
public class ConstraintLayout extends ViewGroup {
    private static final boolean DEBUG = false;
    private static final boolean DEBUG_DRAW_CONSTRAINTS = false;
    public static final int DESIGN_INFO_ID = 0;
    private static final boolean OPTIMIZE_HEIGHT_CHANGE = false;
    private static final String TAG = "ConstraintLayout";
    private static final boolean USE_CONSTRAINTS_HELPER = true;
    public static final String VERSION = "ConstraintLayout-2.2.0-alpha04";
    private static SharedValues sSharedValues = null;
    SparseArray<View> mChildrenByIds;
    private ArrayList<ConstraintHelper> mConstraintHelpers;
    protected ConstraintLayoutStates mConstraintLayoutSpec;
    private ConstraintSet mConstraintSet;
    private int mConstraintSetId;
    private HashMap<String, Integer> mDesignIds;
    protected boolean mDirtyHierarchy;
    private int mLastMeasureHeight;
    int mLastMeasureHeightMode;
    int mLastMeasureHeightSize;
    private int mLastMeasureWidth;
    int mLastMeasureWidthMode;
    int mLastMeasureWidthSize;
    protected ConstraintWidgetContainer mLayoutWidget;
    private int mMaxHeight;
    private int mMaxWidth;
    Measurer mMeasurer;
    private Metrics mMetrics;
    private int mMinHeight;
    private int mMinWidth;
    private ArrayList<ValueModifier> mModifiers;
    private int mOnMeasureHeightMeasureSpec;
    private int mOnMeasureWidthMeasureSpec;
    private int mOptimizationLevel;
    private SparseArray<ConstraintWidget> mTempMapIdToWidget;

    public interface ValueModifier {
        boolean update(int i, int i2, int i3, View view, LayoutParams layoutParams);
    }

    public static SharedValues getSharedValues() {
        if (sSharedValues == null) {
            sSharedValues = new SharedValues();
        }
        return sSharedValues;
    }

    public void setDesignInformation(int type, Object value1, Object value2) {
        if (type == 0 && (value1 instanceof String) && (value2 instanceof Integer)) {
            if (this.mDesignIds == null) {
                this.mDesignIds = new HashMap<>();
            }
            String name = (String) value1;
            int index = name.indexOf("/");
            if (index != -1) {
                name = name.substring(index + 1);
            }
            int id = ((Integer) value2).intValue();
            this.mDesignIds.put(name, Integer.valueOf(id));
        }
    }

    public Object getDesignInformation(int type, Object value) {
        if (type == 0 && (value instanceof String)) {
            String name = (String) value;
            if (this.mDesignIds != null && this.mDesignIds.containsKey(name)) {
                return this.mDesignIds.get(name);
            }
            return null;
        }
        return null;
    }

    public ConstraintLayout(Context context) {
        super(context);
        this.mChildrenByIds = new SparseArray<>();
        this.mConstraintHelpers = new ArrayList<>(4);
        this.mLayoutWidget = new ConstraintWidgetContainer();
        this.mMinWidth = 0;
        this.mMinHeight = 0;
        this.mMaxWidth = Integer.MAX_VALUE;
        this.mMaxHeight = Integer.MAX_VALUE;
        this.mDirtyHierarchy = true;
        this.mOptimizationLevel = 257;
        this.mConstraintSet = null;
        this.mConstraintLayoutSpec = null;
        this.mConstraintSetId = -1;
        this.mDesignIds = new HashMap<>();
        this.mLastMeasureWidth = -1;
        this.mLastMeasureHeight = -1;
        this.mLastMeasureWidthSize = -1;
        this.mLastMeasureHeightSize = -1;
        this.mLastMeasureWidthMode = 0;
        this.mLastMeasureHeightMode = 0;
        this.mTempMapIdToWidget = new SparseArray<>();
        this.mMeasurer = new Measurer(this);
        this.mOnMeasureWidthMeasureSpec = 0;
        this.mOnMeasureHeightMeasureSpec = 0;
        init(null, 0, 0);
    }

    public ConstraintLayout(Context context, AttributeSet attrs) {
        super(context, attrs);
        this.mChildrenByIds = new SparseArray<>();
        this.mConstraintHelpers = new ArrayList<>(4);
        this.mLayoutWidget = new ConstraintWidgetContainer();
        this.mMinWidth = 0;
        this.mMinHeight = 0;
        this.mMaxWidth = Integer.MAX_VALUE;
        this.mMaxHeight = Integer.MAX_VALUE;
        this.mDirtyHierarchy = true;
        this.mOptimizationLevel = 257;
        this.mConstraintSet = null;
        this.mConstraintLayoutSpec = null;
        this.mConstraintSetId = -1;
        this.mDesignIds = new HashMap<>();
        this.mLastMeasureWidth = -1;
        this.mLastMeasureHeight = -1;
        this.mLastMeasureWidthSize = -1;
        this.mLastMeasureHeightSize = -1;
        this.mLastMeasureWidthMode = 0;
        this.mLastMeasureHeightMode = 0;
        this.mTempMapIdToWidget = new SparseArray<>();
        this.mMeasurer = new Measurer(this);
        this.mOnMeasureWidthMeasureSpec = 0;
        this.mOnMeasureHeightMeasureSpec = 0;
        init(attrs, 0, 0);
    }

    public ConstraintLayout(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        this.mChildrenByIds = new SparseArray<>();
        this.mConstraintHelpers = new ArrayList<>(4);
        this.mLayoutWidget = new ConstraintWidgetContainer();
        this.mMinWidth = 0;
        this.mMinHeight = 0;
        this.mMaxWidth = Integer.MAX_VALUE;
        this.mMaxHeight = Integer.MAX_VALUE;
        this.mDirtyHierarchy = true;
        this.mOptimizationLevel = 257;
        this.mConstraintSet = null;
        this.mConstraintLayoutSpec = null;
        this.mConstraintSetId = -1;
        this.mDesignIds = new HashMap<>();
        this.mLastMeasureWidth = -1;
        this.mLastMeasureHeight = -1;
        this.mLastMeasureWidthSize = -1;
        this.mLastMeasureHeightSize = -1;
        this.mLastMeasureWidthMode = 0;
        this.mLastMeasureHeightMode = 0;
        this.mTempMapIdToWidget = new SparseArray<>();
        this.mMeasurer = new Measurer(this);
        this.mOnMeasureWidthMeasureSpec = 0;
        this.mOnMeasureHeightMeasureSpec = 0;
        init(attrs, defStyleAttr, 0);
    }

    public ConstraintLayout(Context context, AttributeSet attrs, int defStyleAttr, int defStyleRes) {
        super(context, attrs, defStyleAttr, defStyleRes);
        this.mChildrenByIds = new SparseArray<>();
        this.mConstraintHelpers = new ArrayList<>(4);
        this.mLayoutWidget = new ConstraintWidgetContainer();
        this.mMinWidth = 0;
        this.mMinHeight = 0;
        this.mMaxWidth = Integer.MAX_VALUE;
        this.mMaxHeight = Integer.MAX_VALUE;
        this.mDirtyHierarchy = true;
        this.mOptimizationLevel = 257;
        this.mConstraintSet = null;
        this.mConstraintLayoutSpec = null;
        this.mConstraintSetId = -1;
        this.mDesignIds = new HashMap<>();
        this.mLastMeasureWidth = -1;
        this.mLastMeasureHeight = -1;
        this.mLastMeasureWidthSize = -1;
        this.mLastMeasureHeightSize = -1;
        this.mLastMeasureWidthMode = 0;
        this.mLastMeasureHeightMode = 0;
        this.mTempMapIdToWidget = new SparseArray<>();
        this.mMeasurer = new Measurer(this);
        this.mOnMeasureWidthMeasureSpec = 0;
        this.mOnMeasureHeightMeasureSpec = 0;
        init(attrs, defStyleAttr, defStyleRes);
    }

    @Override // android.view.View
    public void setId(int id) {
        this.mChildrenByIds.remove(getId());
        super.setId(id);
        this.mChildrenByIds.put(getId(), this);
    }

    class Measurer implements BasicMeasure.Measurer {
        ConstraintLayout mLayout;
        int mLayoutHeightSpec;
        int mLayoutWidthSpec;
        int mPaddingBottom;
        int mPaddingHeight;
        int mPaddingTop;
        int mPaddingWidth;

        public void captureLayoutInfo(int widthSpec, int heightSpec, int top, int bottom, int width, int height) {
            this.mPaddingTop = top;
            this.mPaddingBottom = bottom;
            this.mPaddingWidth = width;
            this.mPaddingHeight = height;
            this.mLayoutWidthSpec = widthSpec;
            this.mLayoutHeightSpec = heightSpec;
        }

        Measurer(ConstraintLayout l) {
            this.mLayout = l;
        }

        /* JADX WARN: Code duplicated, block: B:138:0x0218  */
        /* JADX WARN: Code duplicated, block: B:140:0x0220  */
        /* JADX WARN: Code duplicated, block: B:141:0x0222  */
        /* JADX WARN: Code duplicated, block: B:144:0x0227 A[RETURN] */
        /* JADX WARN: Code duplicated, block: B:145:0x0228  */
        /* JADX WARN: Code duplicated, block: B:147:0x0242  */
        /* JADX WARN: Code duplicated, block: B:157:0x0265  */
        /* JADX WARN: Code duplicated, block: B:159:0x0269  */
        /* JADX WARN: Code duplicated, block: B:162:0x0277  */
        /* JADX WARN: Code duplicated, block: B:165:0x0293  */
        /* JADX WARN: Code duplicated, block: B:166:0x02a0  */
        /* JADX WARN: Code duplicated, block: B:169:0x02a8  */
        /* JADX WARN: Code duplicated, block: B:172:0x02b2  */
        /* JADX WARN: Code duplicated, block: B:173:0x02bf  */
        /* JADX WARN: Code duplicated, block: B:176:0x02c7  */
        /* JADX WARN: Code duplicated, block: B:179:0x02dc  */
        /* JADX WARN: Code duplicated, block: B:180:0x02de A[ADDED_TO_REGION] */
        /* JADX WARN: Code duplicated, block: B:182:0x02ed  */
        /* JADX WARN: Code duplicated, block: B:184:0x02f3 A[ADDED_TO_REGION] */
        /* JADX WARN: Code duplicated, block: B:186:0x02fd  */
        /* JADX WARN: Code duplicated, block: B:188:0x0301 A[ADDED_TO_REGION] */
        /* JADX WARN: Code duplicated, block: B:191:0x0309 A[DONT_INVERT] */
        /* JADX WARN: Code duplicated, block: B:192:0x030b  */
        /* JADX WARN: Code duplicated, block: B:193:0x0312  */
        /* JADX WARN: Code duplicated, block: B:195:0x0316  */
        /* JADX WARN: Code duplicated, block: B:199:0x0331  */
        /* JADX WARN: Code duplicated, block: B:200:0x0333  */
        /* JADX WARN: Code duplicated, block: B:203:0x0338  */
        /* JADX WARN: Code duplicated, block: B:207:0x033f  */
        /* JADX WARN: Code duplicated, block: B:210:0x0346  */
        /* JADX WARN: Code duplicated, block: B:212:0x0349  */
        /* JADX WARN: Code duplicated, block: B:219:0x0365  */
        /* JADX WARN: Code duplicated, block: B:220:0x037a  */
        @Override // androidx.constraintlayout.core.widgets.analyzer.BasicMeasure.Measurer
        public final void measure(ConstraintWidget widget, BasicMeasure.Measure measure) {
            long startMeasure;
            boolean horizontalDimensionKnown;
            boolean horizontalUseRatio;
            boolean horizontalUseRatio2;
            boolean verticalUseRatio;
            boolean verticalUseRatio2;
            LayoutParams params;
            int w;
            int h;
            int width;
            int height;
            boolean optimizeDirect;
            int i;
            int width2;
            int height2;
            int w2;
            boolean hasBaseline;
            boolean z;
            if (widget == null) {
                return;
            }
            if (widget.getVisibility() == 8 && !widget.isInPlaceholder()) {
                measure.measuredWidth = 0;
                measure.measuredHeight = 0;
                measure.measuredBaseline = 0;
                return;
            }
            if (widget.getParent() == null) {
                return;
            }
            long startMeasure2 = 0;
            if (ConstraintLayout.this.mMetrics != null) {
                ConstraintLayout.this.mMetrics.mNumberOfMeasures++;
                startMeasure2 = System.nanoTime();
            }
            ConstraintWidget.DimensionBehaviour horizontalBehavior = measure.horizontalBehavior;
            ConstraintWidget.DimensionBehaviour verticalBehavior = measure.verticalBehavior;
            int horizontalDimension = measure.horizontalDimension;
            int verticalDimension = measure.verticalDimension;
            int horizontalSpec = 0;
            int verticalSpec = 0;
            int heightPadding = this.mPaddingTop + this.mPaddingBottom;
            int widthPadding = this.mPaddingWidth;
            View child = (View) widget.getCompanionWidget();
            switch (horizontalBehavior) {
                case FIXED:
                    startMeasure = startMeasure2;
                    horizontalSpec = View.MeasureSpec.makeMeasureSpec(horizontalDimension, BasicMeasure.EXACTLY);
                    break;
                case WRAP_CONTENT:
                    startMeasure = startMeasure2;
                    horizontalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutWidthSpec, widthPadding, -2);
                    break;
                case MATCH_PARENT:
                    startMeasure = startMeasure2;
                    horizontalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutWidthSpec, widget.getHorizontalMargin() + widthPadding, -1);
                    break;
                case MATCH_CONSTRAINT:
                    horizontalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutWidthSpec, widthPadding, -2);
                    boolean shouldDoWrap = widget.mMatchConstraintDefaultWidth == 1;
                    startMeasure = startMeasure2;
                    if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS || measure.measureStrategy == BasicMeasure.Measure.USE_GIVEN_DIMENSIONS) {
                        boolean otherDimensionStable = child.getMeasuredHeight() == widget.getHeight();
                        boolean useCurrent = measure.measureStrategy == BasicMeasure.Measure.USE_GIVEN_DIMENSIONS || !shouldDoWrap || (shouldDoWrap && otherDimensionStable) || (child instanceof Placeholder) || widget.isResolvedHorizontally();
                        if (useCurrent) {
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(widget.getWidth(), BasicMeasure.EXACTLY);
                        }
                    }
                    break;
                default:
                    startMeasure = startMeasure2;
                    break;
            }
            switch (verticalBehavior) {
                case FIXED:
                    verticalSpec = View.MeasureSpec.makeMeasureSpec(verticalDimension, BasicMeasure.EXACTLY);
                    break;
                case WRAP_CONTENT:
                    verticalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutHeightSpec, heightPadding, -2);
                    break;
                case MATCH_PARENT:
                    verticalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutHeightSpec, widget.getVerticalMargin() + heightPadding, -1);
                    break;
                case MATCH_CONSTRAINT:
                    verticalSpec = ViewGroup.getChildMeasureSpec(this.mLayoutHeightSpec, heightPadding, -2);
                    boolean shouldDoWrap2 = widget.mMatchConstraintDefaultHeight == 1;
                    if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS || measure.measureStrategy == BasicMeasure.Measure.USE_GIVEN_DIMENSIONS) {
                        boolean otherDimensionStable2 = child.getMeasuredWidth() == widget.getWidth();
                        boolean useCurrent2 = measure.measureStrategy == BasicMeasure.Measure.USE_GIVEN_DIMENSIONS || !shouldDoWrap2 || (shouldDoWrap2 && otherDimensionStable2) || (child instanceof Placeholder) || widget.isResolvedVertically();
                        if (useCurrent2) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(widget.getHeight(), BasicMeasure.EXACTLY);
                        }
                    }
                    break;
            }
            ConstraintWidgetContainer container = (ConstraintWidgetContainer) widget.getParent();
            if (container != null && Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 256) && child.getMeasuredWidth() == widget.getWidth() && child.getMeasuredWidth() < container.getWidth() && child.getMeasuredHeight() == widget.getHeight() && child.getMeasuredHeight() < container.getHeight() && child.getBaseline() == widget.getBaselineDistance() && !widget.isMeasureRequested()) {
                boolean similar = isSimilarSpec(widget.getLastHorizontalMeasureSpec(), horizontalSpec, widget.getWidth()) && isSimilarSpec(widget.getLastVerticalMeasureSpec(), verticalSpec, widget.getHeight());
                if (similar) {
                    measure.measuredWidth = widget.getWidth();
                    measure.measuredHeight = widget.getHeight();
                    measure.measuredBaseline = widget.getBaselineDistance();
                    return;
                }
            }
            boolean horizontalMatchConstraints = horizontalBehavior == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT;
            boolean verticalMatchConstraints = verticalBehavior == ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT;
            boolean verticalDimensionKnown = verticalBehavior == ConstraintWidget.DimensionBehaviour.MATCH_PARENT || verticalBehavior == ConstraintWidget.DimensionBehaviour.FIXED;
            boolean horizontalDimensionKnown2 = horizontalBehavior == ConstraintWidget.DimensionBehaviour.MATCH_PARENT || horizontalBehavior == ConstraintWidget.DimensionBehaviour.FIXED;
            if (horizontalMatchConstraints) {
                horizontalDimensionKnown = horizontalDimensionKnown2;
                horizontalUseRatio = widget.mDimensionRatio > 0.0f;
                if (verticalMatchConstraints) {
                    horizontalUseRatio2 = horizontalUseRatio;
                    verticalUseRatio = widget.mDimensionRatio > 0.0f;
                    if (child == null) {
                        return;
                    }
                    verticalUseRatio2 = verticalUseRatio;
                    params = (LayoutParams) child.getLayoutParams();
                    boolean horizontalMatchConstraints2 = horizontalMatchConstraints;
                    boolean verticalMatchConstraints2 = verticalMatchConstraints;
                    if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS && measure.measureStrategy != BasicMeasure.Measure.USE_GIVEN_DIMENSIONS && horizontalMatchConstraints2 && widget.mMatchConstraintDefaultWidth == 0 && verticalMatchConstraints2 && widget.mMatchConstraintDefaultHeight == 0) {
                        height2 = 0;
                        w2 = 0;
                        width2 = 0;
                    } else {
                        if (!(child instanceof VirtualLayout) && (widget instanceof androidx.constraintlayout.core.widgets.VirtualLayout)) {
                            androidx.constraintlayout.core.widgets.VirtualLayout layout = (androidx.constraintlayout.core.widgets.VirtualLayout) widget;
                            ((VirtualLayout) child).onMeasure(layout, horizontalSpec, verticalSpec);
                        } else {
                            child.measure(horizontalSpec, verticalSpec);
                        }
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        w = child.getMeasuredWidth();
                        h = child.getMeasuredHeight();
                        int baseline = child.getBaseline();
                        if (widget.mMatchConstraintMinWidth > 0) {
                            int width3 = Math.max(widget.mMatchConstraintMinWidth, w);
                            width = width3;
                        } else {
                            width = w;
                        }
                        if (widget.mMatchConstraintMaxWidth > 0) {
                            width = Math.min(widget.mMatchConstraintMaxWidth, width);
                        }
                        if (widget.mMatchConstraintMinHeight > 0) {
                            int height3 = Math.max(widget.mMatchConstraintMinHeight, h);
                            height = height3;
                        } else {
                            height = h;
                        }
                        if (widget.mMatchConstraintMaxHeight > 0) {
                            height = Math.min(widget.mMatchConstraintMaxHeight, height);
                        }
                        optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                        if (!optimizeDirect) {
                            if (!horizontalUseRatio2 && verticalDimensionKnown) {
                                float ratio = widget.mDimensionRatio;
                                int width4 = (int) ((height * ratio) + 0.5f);
                                width = width4;
                            } else if (verticalUseRatio2 && horizontalDimensionKnown) {
                                float ratio2 = widget.mDimensionRatio;
                                height = (int) ((width / ratio2) + 0.5f);
                            }
                        }
                        if (w == width || h != height) {
                            if (w == width) {
                                i = BasicMeasure.EXACTLY;
                            } else {
                                i = BasicMeasure.EXACTLY;
                                horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                            }
                            if (h != height) {
                                verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                            }
                            child.measure(horizontalSpec, verticalSpec);
                            widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                            width2 = child.getMeasuredWidth();
                            height2 = child.getMeasuredHeight();
                            int baseline2 = child.getBaseline();
                            w2 = baseline2;
                        } else {
                            width2 = width;
                            height2 = height;
                            w2 = baseline;
                        }
                    }
                    if (w2 != -1) {
                        hasBaseline = true;
                    } else {
                        hasBaseline = false;
                    }
                    if (width2 == measure.horizontalDimension || height2 != measure.verticalDimension) {
                        z = true;
                    } else {
                        z = false;
                    }
                    measure.measuredNeedsSolverPass = z;
                    if (params.mNeedsBaseline) {
                        hasBaseline = true;
                    }
                    if (hasBaseline && w2 != -1 && widget.getBaselineDistance() != w2) {
                        measure.measuredNeedsSolverPass = true;
                    }
                    measure.measuredWidth = width2;
                    measure.measuredHeight = height2;
                    measure.measuredHasBaseline = hasBaseline;
                    measure.measuredBaseline = w2;
                    if (ConstraintLayout.this.mMetrics != null) {
                        long endMeasure = System.nanoTime();
                        ConstraintLayout.this.mMetrics.measuresWidgetsDuration += endMeasure - startMeasure;
                    }
                }
                horizontalUseRatio2 = horizontalUseRatio;
                if (child == null) {
                    return;
                }
                verticalUseRatio2 = verticalUseRatio;
                params = (LayoutParams) child.getLayoutParams();
                boolean horizontalMatchConstraints3 = horizontalMatchConstraints;
                boolean verticalMatchConstraints3 = verticalMatchConstraints;
                if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS) {
                    if (!(child instanceof VirtualLayout)) {
                        child.measure(horizontalSpec, verticalSpec);
                    } else {
                        child.measure(horizontalSpec, verticalSpec);
                    }
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    w = child.getMeasuredWidth();
                    h = child.getMeasuredHeight();
                    int baseline3 = child.getBaseline();
                    if (widget.mMatchConstraintMinWidth > 0) {
                        int width5 = Math.max(widget.mMatchConstraintMinWidth, w);
                        width = width5;
                    } else {
                        width = w;
                    }
                    if (widget.mMatchConstraintMaxWidth > 0) {
                        width = Math.min(widget.mMatchConstraintMaxWidth, width);
                    }
                    if (widget.mMatchConstraintMinHeight > 0) {
                        int height4 = Math.max(widget.mMatchConstraintMinHeight, h);
                        height = height4;
                    } else {
                        height = h;
                    }
                    if (widget.mMatchConstraintMaxHeight > 0) {
                        height = Math.min(widget.mMatchConstraintMaxHeight, height);
                    }
                    optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                    if (!optimizeDirect) {
                        if (!horizontalUseRatio2) {
                            if (verticalUseRatio2) {
                                float ratio3 = widget.mDimensionRatio;
                                height = (int) ((width / ratio3) + 0.5f);
                            }
                        } else if (verticalUseRatio2) {
                            float ratio4 = widget.mDimensionRatio;
                            height = (int) ((width / ratio4) + 0.5f);
                        }
                    }
                    if (w == width) {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline4 = child.getBaseline();
                        w2 = baseline4;
                    } else {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline5 = child.getBaseline();
                        w2 = baseline5;
                    }
                } else {
                    if (!(child instanceof VirtualLayout)) {
                        child.measure(horizontalSpec, verticalSpec);
                    } else {
                        child.measure(horizontalSpec, verticalSpec);
                    }
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    w = child.getMeasuredWidth();
                    h = child.getMeasuredHeight();
                    int baseline6 = child.getBaseline();
                    if (widget.mMatchConstraintMinWidth > 0) {
                        int width6 = Math.max(widget.mMatchConstraintMinWidth, w);
                        width = width6;
                    } else {
                        width = w;
                    }
                    if (widget.mMatchConstraintMaxWidth > 0) {
                        width = Math.min(widget.mMatchConstraintMaxWidth, width);
                    }
                    if (widget.mMatchConstraintMinHeight > 0) {
                        int height5 = Math.max(widget.mMatchConstraintMinHeight, h);
                        height = height5;
                    } else {
                        height = h;
                    }
                    if (widget.mMatchConstraintMaxHeight > 0) {
                        height = Math.min(widget.mMatchConstraintMaxHeight, height);
                    }
                    optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                    if (!optimizeDirect) {
                        if (!horizontalUseRatio2) {
                            if (verticalUseRatio2) {
                                float ratio5 = widget.mDimensionRatio;
                                height = (int) ((width / ratio5) + 0.5f);
                            }
                        } else if (verticalUseRatio2) {
                            float ratio6 = widget.mDimensionRatio;
                            height = (int) ((width / ratio6) + 0.5f);
                        }
                    }
                    if (w == width) {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline7 = child.getBaseline();
                        w2 = baseline7;
                    } else {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline8 = child.getBaseline();
                        w2 = baseline8;
                    }
                }
                if (w2 != -1) {
                    hasBaseline = true;
                } else {
                    hasBaseline = false;
                }
                if (width2 == measure.horizontalDimension) {
                    z = true;
                } else {
                    z = true;
                }
                measure.measuredNeedsSolverPass = z;
                if (params.mNeedsBaseline) {
                    hasBaseline = true;
                }
                if (hasBaseline) {
                    measure.measuredNeedsSolverPass = true;
                }
                measure.measuredWidth = width2;
                measure.measuredHeight = height2;
                measure.measuredHasBaseline = hasBaseline;
                measure.measuredBaseline = w2;
                if (ConstraintLayout.this.mMetrics != null) {
                    long endMeasure2 = System.nanoTime();
                    ConstraintLayout.this.mMetrics.measuresWidgetsDuration += endMeasure2 - startMeasure;
                }
            }
            horizontalDimensionKnown = horizontalDimensionKnown2;
            if (verticalMatchConstraints) {
                horizontalUseRatio2 = horizontalUseRatio;
                if (widget.mDimensionRatio > 0.0f) {
                }
                if (child == null) {
                    return;
                }
                verticalUseRatio2 = verticalUseRatio;
                params = (LayoutParams) child.getLayoutParams();
                boolean horizontalMatchConstraints4 = horizontalMatchConstraints;
                boolean verticalMatchConstraints4 = verticalMatchConstraints;
                if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS) {
                    if (!(child instanceof VirtualLayout)) {
                        child.measure(horizontalSpec, verticalSpec);
                    } else {
                        child.measure(horizontalSpec, verticalSpec);
                    }
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    w = child.getMeasuredWidth();
                    h = child.getMeasuredHeight();
                    int baseline9 = child.getBaseline();
                    if (widget.mMatchConstraintMinWidth > 0) {
                        int width7 = Math.max(widget.mMatchConstraintMinWidth, w);
                        width = width7;
                    } else {
                        width = w;
                    }
                    if (widget.mMatchConstraintMaxWidth > 0) {
                        width = Math.min(widget.mMatchConstraintMaxWidth, width);
                    }
                    if (widget.mMatchConstraintMinHeight > 0) {
                        int height6 = Math.max(widget.mMatchConstraintMinHeight, h);
                        height = height6;
                    } else {
                        height = h;
                    }
                    if (widget.mMatchConstraintMaxHeight > 0) {
                        height = Math.min(widget.mMatchConstraintMaxHeight, height);
                    }
                    optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                    if (!optimizeDirect) {
                        if (!horizontalUseRatio2) {
                            if (verticalUseRatio2) {
                                float ratio7 = widget.mDimensionRatio;
                                height = (int) ((width / ratio7) + 0.5f);
                            }
                        } else if (verticalUseRatio2) {
                            float ratio8 = widget.mDimensionRatio;
                            height = (int) ((width / ratio8) + 0.5f);
                        }
                    }
                    if (w == width) {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline10 = child.getBaseline();
                        w2 = baseline10;
                    } else {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline11 = child.getBaseline();
                        w2 = baseline11;
                    }
                } else {
                    if (!(child instanceof VirtualLayout)) {
                        child.measure(horizontalSpec, verticalSpec);
                    } else {
                        child.measure(horizontalSpec, verticalSpec);
                    }
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    w = child.getMeasuredWidth();
                    h = child.getMeasuredHeight();
                    int baseline12 = child.getBaseline();
                    if (widget.mMatchConstraintMinWidth > 0) {
                        int width8 = Math.max(widget.mMatchConstraintMinWidth, w);
                        width = width8;
                    } else {
                        width = w;
                    }
                    if (widget.mMatchConstraintMaxWidth > 0) {
                        width = Math.min(widget.mMatchConstraintMaxWidth, width);
                    }
                    if (widget.mMatchConstraintMinHeight > 0) {
                        int height7 = Math.max(widget.mMatchConstraintMinHeight, h);
                        height = height7;
                    } else {
                        height = h;
                    }
                    if (widget.mMatchConstraintMaxHeight > 0) {
                        height = Math.min(widget.mMatchConstraintMaxHeight, height);
                    }
                    optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                    if (!optimizeDirect) {
                        if (!horizontalUseRatio2) {
                            if (verticalUseRatio2) {
                                float ratio9 = widget.mDimensionRatio;
                                height = (int) ((width / ratio9) + 0.5f);
                            }
                        } else if (verticalUseRatio2) {
                            float ratio10 = widget.mDimensionRatio;
                            height = (int) ((width / ratio10) + 0.5f);
                        }
                    }
                    if (w == width) {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline13 = child.getBaseline();
                        w2 = baseline13;
                    } else {
                        if (w == width) {
                            i = BasicMeasure.EXACTLY;
                        } else {
                            i = BasicMeasure.EXACTLY;
                            horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                        }
                        if (h != height) {
                            verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                        }
                        child.measure(horizontalSpec, verticalSpec);
                        widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                        width2 = child.getMeasuredWidth();
                        height2 = child.getMeasuredHeight();
                        int baseline14 = child.getBaseline();
                        w2 = baseline14;
                    }
                }
                if (w2 != -1) {
                    hasBaseline = true;
                } else {
                    hasBaseline = false;
                }
                if (width2 == measure.horizontalDimension) {
                    z = true;
                } else {
                    z = true;
                }
                measure.measuredNeedsSolverPass = z;
                if (params.mNeedsBaseline) {
                    hasBaseline = true;
                }
                if (hasBaseline) {
                    measure.measuredNeedsSolverPass = true;
                }
                measure.measuredWidth = width2;
                measure.measuredHeight = height2;
                measure.measuredHasBaseline = hasBaseline;
                measure.measuredBaseline = w2;
                if (ConstraintLayout.this.mMetrics != null) {
                    long endMeasure3 = System.nanoTime();
                    ConstraintLayout.this.mMetrics.measuresWidgetsDuration += endMeasure3 - startMeasure;
                }
            }
            horizontalUseRatio2 = horizontalUseRatio;
            if (child == null) {
                return;
            }
            verticalUseRatio2 = verticalUseRatio;
            params = (LayoutParams) child.getLayoutParams();
            boolean horizontalMatchConstraints5 = horizontalMatchConstraints;
            boolean verticalMatchConstraints5 = verticalMatchConstraints;
            if (measure.measureStrategy == BasicMeasure.Measure.TRY_GIVEN_DIMENSIONS) {
                if (!(child instanceof VirtualLayout)) {
                    child.measure(horizontalSpec, verticalSpec);
                } else {
                    child.measure(horizontalSpec, verticalSpec);
                }
                widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                w = child.getMeasuredWidth();
                h = child.getMeasuredHeight();
                int baseline15 = child.getBaseline();
                if (widget.mMatchConstraintMinWidth > 0) {
                    int width9 = Math.max(widget.mMatchConstraintMinWidth, w);
                    width = width9;
                } else {
                    width = w;
                }
                if (widget.mMatchConstraintMaxWidth > 0) {
                    width = Math.min(widget.mMatchConstraintMaxWidth, width);
                }
                if (widget.mMatchConstraintMinHeight > 0) {
                    int height8 = Math.max(widget.mMatchConstraintMinHeight, h);
                    height = height8;
                } else {
                    height = h;
                }
                if (widget.mMatchConstraintMaxHeight > 0) {
                    height = Math.min(widget.mMatchConstraintMaxHeight, height);
                }
                optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                if (!optimizeDirect) {
                    if (!horizontalUseRatio2) {
                        if (verticalUseRatio2) {
                            float ratio11 = widget.mDimensionRatio;
                            height = (int) ((width / ratio11) + 0.5f);
                        }
                    } else if (verticalUseRatio2) {
                        float ratio12 = widget.mDimensionRatio;
                        height = (int) ((width / ratio12) + 0.5f);
                    }
                }
                if (w == width) {
                    if (w == width) {
                        i = BasicMeasure.EXACTLY;
                    } else {
                        i = BasicMeasure.EXACTLY;
                        horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                    }
                    if (h != height) {
                        verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                    }
                    child.measure(horizontalSpec, verticalSpec);
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    width2 = child.getMeasuredWidth();
                    height2 = child.getMeasuredHeight();
                    int baseline16 = child.getBaseline();
                    w2 = baseline16;
                } else {
                    if (w == width) {
                        i = BasicMeasure.EXACTLY;
                    } else {
                        i = BasicMeasure.EXACTLY;
                        horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                    }
                    if (h != height) {
                        verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                    }
                    child.measure(horizontalSpec, verticalSpec);
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    width2 = child.getMeasuredWidth();
                    height2 = child.getMeasuredHeight();
                    int baseline17 = child.getBaseline();
                    w2 = baseline17;
                }
            } else {
                if (!(child instanceof VirtualLayout)) {
                    child.measure(horizontalSpec, verticalSpec);
                } else {
                    child.measure(horizontalSpec, verticalSpec);
                }
                widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                w = child.getMeasuredWidth();
                h = child.getMeasuredHeight();
                int baseline18 = child.getBaseline();
                if (widget.mMatchConstraintMinWidth > 0) {
                    int width10 = Math.max(widget.mMatchConstraintMinWidth, w);
                    width = width10;
                } else {
                    width = w;
                }
                if (widget.mMatchConstraintMaxWidth > 0) {
                    width = Math.min(widget.mMatchConstraintMaxWidth, width);
                }
                if (widget.mMatchConstraintMinHeight > 0) {
                    int height9 = Math.max(widget.mMatchConstraintMinHeight, h);
                    height = height9;
                } else {
                    height = h;
                }
                if (widget.mMatchConstraintMaxHeight > 0) {
                    height = Math.min(widget.mMatchConstraintMaxHeight, height);
                }
                optimizeDirect = Optimizer.enabled(ConstraintLayout.this.mOptimizationLevel, 1);
                if (!optimizeDirect) {
                    if (!horizontalUseRatio2) {
                        if (verticalUseRatio2) {
                            float ratio13 = widget.mDimensionRatio;
                            height = (int) ((width / ratio13) + 0.5f);
                        }
                    } else if (verticalUseRatio2) {
                        float ratio14 = widget.mDimensionRatio;
                        height = (int) ((width / ratio14) + 0.5f);
                    }
                }
                if (w == width) {
                    if (w == width) {
                        i = BasicMeasure.EXACTLY;
                    } else {
                        i = BasicMeasure.EXACTLY;
                        horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                    }
                    if (h != height) {
                        verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                    }
                    child.measure(horizontalSpec, verticalSpec);
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    width2 = child.getMeasuredWidth();
                    height2 = child.getMeasuredHeight();
                    int baseline19 = child.getBaseline();
                    w2 = baseline19;
                } else {
                    if (w == width) {
                        i = BasicMeasure.EXACTLY;
                    } else {
                        i = BasicMeasure.EXACTLY;
                        horizontalSpec = View.MeasureSpec.makeMeasureSpec(width, BasicMeasure.EXACTLY);
                    }
                    if (h != height) {
                        verticalSpec = View.MeasureSpec.makeMeasureSpec(height, i);
                    }
                    child.measure(horizontalSpec, verticalSpec);
                    widget.setLastMeasureSpec(horizontalSpec, verticalSpec);
                    width2 = child.getMeasuredWidth();
                    height2 = child.getMeasuredHeight();
                    int baseline110 = child.getBaseline();
                    w2 = baseline110;
                }
            }
            if (w2 != -1) {
                hasBaseline = true;
            } else {
                hasBaseline = false;
            }
            if (width2 == measure.horizontalDimension) {
                z = true;
            } else {
                z = true;
            }
            measure.measuredNeedsSolverPass = z;
            if (params.mNeedsBaseline) {
                hasBaseline = true;
            }
            if (hasBaseline) {
                measure.measuredNeedsSolverPass = true;
            }
            measure.measuredWidth = width2;
            measure.measuredHeight = height2;
            measure.measuredHasBaseline = hasBaseline;
            measure.measuredBaseline = w2;
            if (ConstraintLayout.this.mMetrics != null) {
                long endMeasure4 = System.nanoTime();
                ConstraintLayout.this.mMetrics.measuresWidgetsDuration += endMeasure4 - startMeasure;
            }
        }

        private boolean isSimilarSpec(int lastMeasureSpec, int spec, int widgetSize) {
            if (lastMeasureSpec == spec) {
                return true;
            }
            int lastMode = View.MeasureSpec.getMode(lastMeasureSpec);
            int mode = View.MeasureSpec.getMode(spec);
            int size = View.MeasureSpec.getSize(spec);
            return mode == 1073741824 && (lastMode == Integer.MIN_VALUE || lastMode == 0) && widgetSize == size;
        }

        @Override // androidx.constraintlayout.core.widgets.analyzer.BasicMeasure.Measurer
        public final void didMeasures() {
            ConstraintLayout constraintLayout;
            int widgetsCount = this.mLayout.getChildCount();
            int i = 0;
            while (true) {
                constraintLayout = this.mLayout;
                if (i >= widgetsCount) {
                    break;
                }
                View child = constraintLayout.getChildAt(i);
                if (child instanceof Placeholder) {
                    ((Placeholder) child).updatePostMeasure(this.mLayout);
                }
                i++;
            }
            int helperCount = constraintLayout.mConstraintHelpers.size();
            if (helperCount > 0) {
                for (int i2 = 0; i2 < helperCount; i2++) {
                    ConstraintHelper helper = (ConstraintHelper) this.mLayout.mConstraintHelpers.get(i2);
                    helper.updatePostMeasure(this.mLayout);
                }
            }
        }
    }

    private void init(AttributeSet attrs, int defStyleAttr, int defStyleRes) {
        this.mLayoutWidget.setCompanionWidget(this);
        this.mLayoutWidget.setMeasurer(this.mMeasurer);
        this.mChildrenByIds.put(getId(), this);
        this.mConstraintSet = null;
        if (attrs != null) {
            TypedArray a = getContext().obtainStyledAttributes(attrs, R.styleable.ConstraintLayout_Layout, defStyleAttr, defStyleRes);
            int count = a.getIndexCount();
            for (int i = 0; i < count; i++) {
                int attr = a.getIndex(i);
                if (attr == R.styleable.ConstraintLayout_Layout_android_minWidth) {
                    this.mMinWidth = a.getDimensionPixelOffset(attr, this.mMinWidth);
                } else if (attr == R.styleable.ConstraintLayout_Layout_android_minHeight) {
                    this.mMinHeight = a.getDimensionPixelOffset(attr, this.mMinHeight);
                } else if (attr == R.styleable.ConstraintLayout_Layout_android_maxWidth) {
                    this.mMaxWidth = a.getDimensionPixelOffset(attr, this.mMaxWidth);
                } else if (attr == R.styleable.ConstraintLayout_Layout_android_maxHeight) {
                    this.mMaxHeight = a.getDimensionPixelOffset(attr, this.mMaxHeight);
                } else if (attr == R.styleable.ConstraintLayout_Layout_layout_optimizationLevel) {
                    this.mOptimizationLevel = a.getInt(attr, this.mOptimizationLevel);
                } else if (attr == R.styleable.ConstraintLayout_Layout_layoutDescription) {
                    int id = a.getResourceId(attr, 0);
                    if (id != 0) {
                        try {
                            parseLayoutDescription(id);
                        } catch (Resources.NotFoundException e) {
                            this.mConstraintLayoutSpec = null;
                        }
                    }
                } else if (attr == R.styleable.ConstraintLayout_Layout_constraintSet) {
                    int id2 = a.getResourceId(attr, 0);
                    try {
                        this.mConstraintSet = new ConstraintSet();
                        this.mConstraintSet.load(getContext(), id2);
                    } catch (Resources.NotFoundException e2) {
                        this.mConstraintSet = null;
                    }
                    this.mConstraintSetId = id2;
                }
            }
            a.recycle();
        }
        this.mLayoutWidget.setOptimizationLevel(this.mOptimizationLevel);
    }

    protected void parseLayoutDescription(int id) {
        this.mConstraintLayoutSpec = new ConstraintLayoutStates(getContext(), this, id);
    }

    @Override // android.view.ViewGroup
    public void onViewAdded(View view) {
        super.onViewAdded(view);
        ConstraintWidget widget = getViewWidget(view);
        if ((view instanceof Guideline) && !(widget instanceof androidx.constraintlayout.core.widgets.Guideline)) {
            LayoutParams layoutParams = (LayoutParams) view.getLayoutParams();
            layoutParams.mWidget = new androidx.constraintlayout.core.widgets.Guideline();
            layoutParams.mIsGuideline = true;
            ((androidx.constraintlayout.core.widgets.Guideline) layoutParams.mWidget).setOrientation(layoutParams.orientation);
        }
        if (view instanceof ConstraintHelper) {
            ConstraintHelper helper = (ConstraintHelper) view;
            helper.validateParams();
            ((LayoutParams) view.getLayoutParams()).mIsHelper = true;
            if (!this.mConstraintHelpers.contains(helper)) {
                this.mConstraintHelpers.add(helper);
            }
        }
        this.mChildrenByIds.put(view.getId(), view);
        this.mDirtyHierarchy = true;
    }

    @Override // android.view.ViewGroup
    public void onViewRemoved(View view) {
        super.onViewRemoved(view);
        this.mChildrenByIds.remove(view.getId());
        ConstraintWidget widget = getViewWidget(view);
        this.mLayoutWidget.remove(widget);
        this.mConstraintHelpers.remove(view);
        this.mDirtyHierarchy = true;
    }

    public void setMinWidth(int value) {
        if (value == this.mMinWidth) {
            return;
        }
        this.mMinWidth = value;
        requestLayout();
    }

    public void setMinHeight(int value) {
        if (value == this.mMinHeight) {
            return;
        }
        this.mMinHeight = value;
        requestLayout();
    }

    public int getMinWidth() {
        return this.mMinWidth;
    }

    public int getMinHeight() {
        return this.mMinHeight;
    }

    public void setMaxWidth(int value) {
        if (value == this.mMaxWidth) {
            return;
        }
        this.mMaxWidth = value;
        requestLayout();
    }

    public void setMaxHeight(int value) {
        if (value == this.mMaxHeight) {
            return;
        }
        this.mMaxHeight = value;
        requestLayout();
    }

    public int getMaxWidth() {
        return this.mMaxWidth;
    }

    public int getMaxHeight() {
        return this.mMaxHeight;
    }

    private boolean updateHierarchy() throws IllegalAccessException {
        int count = getChildCount();
        boolean recompute = false;
        for (int i = 0; i < count; i++) {
            View child = getChildAt(i);
            if (child.isLayoutRequested()) {
                recompute = true;
                break;
            }
        }
        if (recompute) {
            setChildrenConstraints();
        }
        return recompute;
    }

    private void setChildrenConstraints() throws IllegalAccessException {
        boolean isInEditMode = isInEditMode();
        int count = getChildCount();
        for (int i = 0; i < count; i++) {
            ConstraintWidget widget = getViewWidget(getChildAt(i));
            if (widget != null) {
                widget.reset();
            }
        }
        if (isInEditMode) {
            for (int i2 = 0; i2 < count; i2++) {
                View view = getChildAt(i2);
                try {
                    String IdAsString = getResources().getResourceName(view.getId());
                    setDesignInformation(0, IdAsString, Integer.valueOf(view.getId()));
                    int slashIndex = IdAsString.indexOf(47);
                    if (slashIndex != -1) {
                        IdAsString = IdAsString.substring(slashIndex + 1);
                    }
                    getTargetWidget(view.getId()).setDebugName(IdAsString);
                } catch (Resources.NotFoundException e) {
                }
            }
        }
        if (this.mConstraintSetId != -1) {
            for (int i3 = 0; i3 < count; i3++) {
                View child = getChildAt(i3);
                if (child.getId() == this.mConstraintSetId && (child instanceof Constraints)) {
                    this.mConstraintSet = ((Constraints) child).getConstraintSet();
                }
            }
        }
        if (this.mConstraintSet != null) {
            this.mConstraintSet.applyToInternal(this, true);
        }
        this.mLayoutWidget.removeAllChildren();
        int helperCount = this.mConstraintHelpers.size();
        if (helperCount > 0) {
            for (int i4 = 0; i4 < helperCount; i4++) {
                ConstraintHelper helper = this.mConstraintHelpers.get(i4);
                helper.updatePreLayout(this);
            }
        }
        for (int i5 = 0; i5 < count; i5++) {
            View child2 = getChildAt(i5);
            if (child2 instanceof Placeholder) {
                ((Placeholder) child2).updatePreLayout(this);
            }
        }
        this.mTempMapIdToWidget.clear();
        this.mTempMapIdToWidget.put(0, this.mLayoutWidget);
        this.mTempMapIdToWidget.put(getId(), this.mLayoutWidget);
        for (int i6 = 0; i6 < count; i6++) {
            View child3 = getChildAt(i6);
            this.mTempMapIdToWidget.put(child3.getId(), getViewWidget(child3));
        }
        for (int i7 = 0; i7 < count; i7++) {
            View child4 = getChildAt(i7);
            ConstraintWidget widget2 = getViewWidget(child4);
            if (widget2 != null) {
                LayoutParams layoutParams = (LayoutParams) child4.getLayoutParams();
                this.mLayoutWidget.add(widget2);
                applyConstraintsFromLayoutParams(isInEditMode, child4, widget2, layoutParams, this.mTempMapIdToWidget);
            }
        }
    }

    /* JADX INFO: Access modifiers changed from: protected */
    public void applyConstraintsFromLayoutParams(boolean isInEditMode, View child, ConstraintWidget widget, LayoutParams layoutParams, SparseArray<ConstraintWidget> idToWidget) {
        ConstraintLayout constraintLayout;
        int resolveGoneRightMargin;
        ConstraintWidget target;
        ConstraintWidget target2;
        ConstraintWidget target3;
        ConstraintWidget target4;
        LayoutParams layoutParams2;
        ConstraintWidget constraintWidget = widget;
        layoutParams.validate();
        layoutParams.helped = false;
        constraintWidget.setVisibility(child.getVisibility());
        if (layoutParams.mIsInPlaceholder) {
            constraintWidget.setInPlaceholder(true);
            constraintWidget.setVisibility(8);
        }
        constraintWidget.setCompanionWidget(child);
        if (!(child instanceof ConstraintHelper)) {
            constraintLayout = this;
        } else {
            ConstraintHelper helper = (ConstraintHelper) child;
            constraintLayout = this;
            helper.resolveRtl(constraintWidget, constraintLayout.mLayoutWidget.isRtl());
        }
        if (layoutParams.mIsGuideline) {
            androidx.constraintlayout.core.widgets.Guideline guideline = (androidx.constraintlayout.core.widgets.Guideline) constraintWidget;
            int resolvedGuideBegin = layoutParams.mResolvedGuideBegin;
            int resolvedGuideEnd = layoutParams.mResolvedGuideEnd;
            float resolvedGuidePercent = layoutParams.mResolvedGuidePercent;
            if (resolvedGuidePercent != -1.0f) {
                guideline.setGuidePercent(resolvedGuidePercent);
            } else if (resolvedGuideBegin != -1) {
                guideline.setGuideBegin(resolvedGuideBegin);
            } else if (resolvedGuideEnd != -1) {
                guideline.setGuideEnd(resolvedGuideEnd);
            }
            return;
        }
        int resolvedLeftToLeft = layoutParams.mResolvedLeftToLeft;
        int resolvedLeftToRight = layoutParams.mResolvedLeftToRight;
        int resolvedRightToLeft = layoutParams.mResolvedRightToLeft;
        int resolvedRightToRight = layoutParams.mResolvedRightToRight;
        int resolveGoneLeftMargin = layoutParams.mResolveGoneLeftMargin;
        int resolveGoneRightMargin2 = layoutParams.mResolveGoneRightMargin;
        float resolvedHorizontalBias = layoutParams.mResolvedHorizontalBias;
        if (layoutParams.circleConstraint != -1) {
            ConstraintWidget target5 = idToWidget.get(layoutParams.circleConstraint);
            if (target5 != null) {
                constraintWidget.connectCircularConstraint(target5, layoutParams.circleAngle, layoutParams.circleRadius);
            }
            layoutParams2 = layoutParams;
        } else {
            if (resolvedLeftToLeft != -1) {
                ConstraintWidget target6 = idToWidget.get(resolvedLeftToLeft);
                if (target6 == null) {
                    resolveGoneRightMargin = resolveGoneRightMargin2;
                } else {
                    resolveGoneRightMargin = resolveGoneRightMargin2;
                    constraintWidget.immediateConnect(ConstraintAnchor.Type.LEFT, target6, ConstraintAnchor.Type.LEFT, layoutParams.leftMargin, resolveGoneLeftMargin);
                }
            } else {
                resolveGoneRightMargin = resolveGoneRightMargin2;
                resolvedHorizontalBias = resolvedHorizontalBias;
                if (resolvedLeftToRight != -1 && (target = idToWidget.get(resolvedLeftToRight)) != null) {
                    widget.immediateConnect(ConstraintAnchor.Type.LEFT, target, ConstraintAnchor.Type.RIGHT, layoutParams.leftMargin, resolveGoneLeftMargin);
                }
            }
            if (resolvedRightToLeft != -1) {
                ConstraintWidget target7 = idToWidget.get(resolvedRightToLeft);
                if (target7 != null) {
                    widget.immediateConnect(ConstraintAnchor.Type.RIGHT, target7, ConstraintAnchor.Type.LEFT, layoutParams.rightMargin, resolveGoneRightMargin);
                }
            } else if (resolvedRightToRight != -1 && (target2 = idToWidget.get(resolvedRightToRight)) != null) {
                widget.immediateConnect(ConstraintAnchor.Type.RIGHT, target2, ConstraintAnchor.Type.RIGHT, layoutParams.rightMargin, resolveGoneRightMargin);
            }
            if (layoutParams.topToTop != -1) {
                ConstraintWidget target8 = idToWidget.get(layoutParams.topToTop);
                if (target8 != null) {
                    widget.immediateConnect(ConstraintAnchor.Type.TOP, target8, ConstraintAnchor.Type.TOP, layoutParams.topMargin, layoutParams.goneTopMargin);
                }
            } else if (layoutParams.topToBottom != -1 && (target3 = idToWidget.get(layoutParams.topToBottom)) != null) {
                widget.immediateConnect(ConstraintAnchor.Type.TOP, target3, ConstraintAnchor.Type.BOTTOM, layoutParams.topMargin, layoutParams.goneTopMargin);
            }
            if (layoutParams.bottomToTop != -1) {
                ConstraintWidget target9 = idToWidget.get(layoutParams.bottomToTop);
                if (target9 != null) {
                    widget.immediateConnect(ConstraintAnchor.Type.BOTTOM, target9, ConstraintAnchor.Type.TOP, layoutParams.bottomMargin, layoutParams.goneBottomMargin);
                }
            } else if (layoutParams.bottomToBottom != -1 && (target4 = idToWidget.get(layoutParams.bottomToBottom)) != null) {
                widget.immediateConnect(ConstraintAnchor.Type.BOTTOM, target4, ConstraintAnchor.Type.BOTTOM, layoutParams.bottomMargin, layoutParams.goneBottomMargin);
            }
            if (layoutParams.baselineToBaseline != -1) {
                layoutParams2 = layoutParams;
                constraintLayout.setWidgetBaseline(widget, layoutParams2, idToWidget, layoutParams.baselineToBaseline, ConstraintAnchor.Type.BASELINE);
                constraintWidget = widget;
            } else {
                layoutParams2 = layoutParams;
                if (layoutParams2.baselineToTop != -1) {
                    setWidgetBaseline(widget, layoutParams2, idToWidget, layoutParams2.baselineToTop, ConstraintAnchor.Type.TOP);
                    constraintWidget = widget;
                } else if (layoutParams2.baselineToBottom == -1) {
                    constraintWidget = widget;
                } else {
                    setWidgetBaseline(widget, layoutParams2, idToWidget, layoutParams2.baselineToBottom, ConstraintAnchor.Type.BOTTOM);
                    constraintWidget = widget;
                }
            }
            if (resolvedHorizontalBias >= 0.0f) {
                constraintWidget.setHorizontalBiasPercent(resolvedHorizontalBias);
            }
            if (layoutParams2.verticalBias >= 0.0f) {
                constraintWidget.setVerticalBiasPercent(layoutParams2.verticalBias);
            }
        }
        if (isInEditMode && (layoutParams2.editorAbsoluteX != -1 || layoutParams2.editorAbsoluteY != -1)) {
            constraintWidget.setOrigin(layoutParams2.editorAbsoluteX, layoutParams2.editorAbsoluteY);
        }
        if (!layoutParams2.mHorizontalDimensionFixed) {
            if (layoutParams2.width == -1) {
                if (layoutParams2.constrainedWidth) {
                    constraintWidget.setHorizontalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT);
                } else {
                    constraintWidget.setHorizontalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_PARENT);
                }
                constraintWidget.getAnchor(ConstraintAnchor.Type.LEFT).mMargin = layoutParams2.leftMargin;
                constraintWidget.getAnchor(ConstraintAnchor.Type.RIGHT).mMargin = layoutParams2.rightMargin;
            } else {
                constraintWidget.setHorizontalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT);
                constraintWidget.setWidth(0);
            }
        } else {
            constraintWidget.setHorizontalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.FIXED);
            constraintWidget.setWidth(layoutParams2.width);
            if (layoutParams2.width == -2) {
                constraintWidget.setHorizontalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.WRAP_CONTENT);
            }
        }
        if (!layoutParams2.mVerticalDimensionFixed) {
            if (layoutParams2.height == -1) {
                if (layoutParams2.constrainedHeight) {
                    constraintWidget.setVerticalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT);
                } else {
                    constraintWidget.setVerticalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_PARENT);
                }
                constraintWidget.getAnchor(ConstraintAnchor.Type.TOP).mMargin = layoutParams2.topMargin;
                constraintWidget.getAnchor(ConstraintAnchor.Type.BOTTOM).mMargin = layoutParams2.bottomMargin;
            } else {
                constraintWidget.setVerticalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.MATCH_CONSTRAINT);
                constraintWidget.setHeight(0);
            }
        } else {
            constraintWidget.setVerticalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.FIXED);
            constraintWidget.setHeight(layoutParams2.height);
            if (layoutParams2.height == -2) {
                constraintWidget.setVerticalDimensionBehaviour(ConstraintWidget.DimensionBehaviour.WRAP_CONTENT);
            }
        }
        constraintWidget.setDimensionRatio(layoutParams2.dimensionRatio);
        constraintWidget.setHorizontalWeight(layoutParams2.horizontalWeight);
        constraintWidget.setVerticalWeight(layoutParams2.verticalWeight);
        constraintWidget.setHorizontalChainStyle(layoutParams2.horizontalChainStyle);
        constraintWidget.setVerticalChainStyle(layoutParams2.verticalChainStyle);
        constraintWidget.setWrapBehaviorInParent(layoutParams2.wrapBehaviorInParent);
        constraintWidget.setHorizontalMatchStyle(layoutParams2.matchConstraintDefaultWidth, layoutParams2.matchConstraintMinWidth, layoutParams2.matchConstraintMaxWidth, layoutParams2.matchConstraintPercentWidth);
        constraintWidget.setVerticalMatchStyle(layoutParams2.matchConstraintDefaultHeight, layoutParams2.matchConstraintMinHeight, layoutParams2.matchConstraintMaxHeight, layoutParams2.matchConstraintPercentHeight);
    }

    private void setWidgetBaseline(ConstraintWidget widget, LayoutParams layoutParams, SparseArray<ConstraintWidget> idToWidget, int baselineTarget, ConstraintAnchor.Type type) {
        View view = this.mChildrenByIds.get(baselineTarget);
        ConstraintWidget target = idToWidget.get(baselineTarget);
        if (target != null && view != null && (view.getLayoutParams() instanceof LayoutParams)) {
            layoutParams.mNeedsBaseline = true;
            if (type == ConstraintAnchor.Type.BASELINE) {
                LayoutParams targetParams = (LayoutParams) view.getLayoutParams();
                targetParams.mNeedsBaseline = true;
                targetParams.mWidget.setHasBaseline(true);
            }
            ConstraintAnchor baseline = widget.getAnchor(ConstraintAnchor.Type.BASELINE);
            ConstraintAnchor targetAnchor = target.getAnchor(type);
            baseline.connect(targetAnchor, layoutParams.baselineMargin, layoutParams.goneBaselineMargin, true);
            widget.setHasBaseline(true);
            widget.getAnchor(ConstraintAnchor.Type.TOP).reset();
            widget.getAnchor(ConstraintAnchor.Type.BOTTOM).reset();
        }
    }

    private ConstraintWidget getTargetWidget(int id) {
        if (id == 0) {
            return this.mLayoutWidget;
        }
        View view = this.mChildrenByIds.get(id);
        if (view == null && (view = findViewById(id)) != null && view != this && view.getParent() == this) {
            onViewAdded(view);
        }
        if (view == this) {
            return this.mLayoutWidget;
        }
        if (view == null) {
            return null;
        }
        return ((LayoutParams) view.getLayoutParams()).mWidget;
    }

    public final ConstraintWidget getViewWidget(View view) {
        if (view == this) {
            return this.mLayoutWidget;
        }
        if (view != null) {
            if (view.getLayoutParams() instanceof LayoutParams) {
                return ((LayoutParams) view.getLayoutParams()).mWidget;
            }
            view.setLayoutParams(generateLayoutParams(view.getLayoutParams()));
            if (view.getLayoutParams() instanceof LayoutParams) {
                return ((LayoutParams) view.getLayoutParams()).mWidget;
            }
            return null;
        }
        return null;
    }

    public void fillMetrics(Metrics metrics) {
        this.mMetrics = metrics;
        this.mLayoutWidget.fillMetrics(metrics);
    }

    /* JADX INFO: Access modifiers changed from: protected */
    public void resolveSystem(ConstraintWidgetContainer layout, int optimizationLevel, int widthMeasureSpec, int heightMeasureSpec) {
        int paddingX;
        int widthMode = View.MeasureSpec.getMode(widthMeasureSpec);
        int widthSize = View.MeasureSpec.getSize(widthMeasureSpec);
        int heightMode = View.MeasureSpec.getMode(heightMeasureSpec);
        int heightSize = View.MeasureSpec.getSize(heightMeasureSpec);
        int paddingY = Math.max(0, getPaddingTop());
        int paddingBottom = Math.max(0, getPaddingBottom());
        int paddingHeight = paddingY + paddingBottom;
        int paddingWidth = getPaddingWidth();
        this.mMeasurer.captureLayoutInfo(widthMeasureSpec, heightMeasureSpec, paddingY, paddingBottom, paddingWidth, paddingHeight);
        int paddingStart = Math.max(0, getPaddingStart());
        int paddingEnd = Math.max(0, getPaddingEnd());
        if (paddingStart > 0 || paddingEnd > 0) {
            if (isRtl()) {
                paddingX = paddingEnd;
            } else {
                paddingX = paddingStart;
            }
        } else {
            paddingX = Math.max(0, getPaddingLeft());
        }
        int widthSize2 = widthSize - paddingWidth;
        int heightSize2 = heightSize - paddingHeight;
        setSelfDimensionBehaviour(layout, widthMode, widthSize2, heightMode, heightSize2);
        layout.measure(optimizationLevel, widthMode, widthSize2, heightMode, heightSize2, this.mLastMeasureWidth, this.mLastMeasureHeight, paddingX, paddingY);
    }

    /* JADX INFO: Access modifiers changed from: protected */
    public void resolveMeasuredDimension(int widthMeasureSpec, int heightMeasureSpec, int measuredWidth, int measuredHeight, boolean isWidthMeasuredTooSmall, boolean isHeightMeasuredTooSmall) {
        int heightPadding = this.mMeasurer.mPaddingHeight;
        int widthPadding = this.mMeasurer.mPaddingWidth;
        int androidLayoutWidth = measuredWidth + widthPadding;
        int androidLayoutHeight = measuredHeight + heightPadding;
        int resolvedWidthSize = resolveSizeAndState(androidLayoutWidth, widthMeasureSpec, 0);
        int resolvedHeightSize = resolveSizeAndState(androidLayoutHeight, heightMeasureSpec, 0 << 16);
        int resolvedWidthSize2 = resolvedWidthSize & ViewCompat.MEASURED_SIZE_MASK;
        int resolvedHeightSize2 = resolvedHeightSize & ViewCompat.MEASURED_SIZE_MASK;
        int resolvedWidthSize3 = Math.min(this.mMaxWidth, resolvedWidthSize2);
        int resolvedHeightSize3 = Math.min(this.mMaxHeight, resolvedHeightSize2);
        if (isWidthMeasuredTooSmall) {
            resolvedWidthSize3 |= 16777216;
        }
        if (isHeightMeasuredTooSmall) {
            resolvedHeightSize3 |= 16777216;
        }
        setMeasuredDimension(resolvedWidthSize3, resolvedHeightSize3);
        this.mLastMeasureWidth = resolvedWidthSize3;
        this.mLastMeasureHeight = resolvedHeightSize3;
    }

    @Override // android.view.View
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        long time;
        if (this.mMetrics == null) {
            time = 0;
        } else {
            long time2 = System.nanoTime();
            this.mMetrics.mChildCount = getChildCount();
            this.mMetrics.mMeasureCalls++;
            time = time2;
        }
        this.mDirtyHierarchy |= dynamicUpdateConstraints(widthMeasureSpec, heightMeasureSpec);
        if (!this.mDirtyHierarchy && 0 == 0) {
            int count = getChildCount();
            for (int i = 0; i < count; i++) {
                View child = getChildAt(i);
                if (child.isLayoutRequested()) {
                    this.mDirtyHierarchy = true;
                    break;
                }
            }
        }
        if (!this.mDirtyHierarchy && 0 != 0) {
            resolveMeasuredDimension(widthMeasureSpec, heightMeasureSpec, this.mLayoutWidget.getWidth(), this.mLayoutWidget.getHeight(), this.mLayoutWidget.isWidthMeasuredTooSmall(), this.mLayoutWidget.isHeightMeasuredTooSmall());
            if (this.mMetrics != null) {
                this.mMetrics.mMeasureDuration += System.nanoTime() - time;
                return;
            }
            return;
        }
        this.mOnMeasureWidthMeasureSpec = widthMeasureSpec;
        this.mOnMeasureHeightMeasureSpec = heightMeasureSpec;
        this.mLayoutWidget.setRtl(isRtl());
        if (this.mDirtyHierarchy) {
            this.mDirtyHierarchy = false;
            if (updateHierarchy()) {
                this.mLayoutWidget.updateHierarchy();
            }
        }
        this.mLayoutWidget.fillMetrics(this.mMetrics);
        resolveSystem(this.mLayoutWidget, this.mOptimizationLevel, widthMeasureSpec, heightMeasureSpec);
        resolveMeasuredDimension(widthMeasureSpec, heightMeasureSpec, this.mLayoutWidget.getWidth(), this.mLayoutWidget.getHeight(), this.mLayoutWidget.isWidthMeasuredTooSmall(), this.mLayoutWidget.isHeightMeasuredTooSmall());
        if (this.mMetrics != null) {
            this.mMetrics.mMeasureDuration += System.nanoTime() - time;
        }
    }

    /* JADX INFO: Access modifiers changed from: protected */
    public boolean isRtl() {
        boolean isRtlSupported = (getContext().getApplicationInfo().flags & 4194304) != 0;
        return isRtlSupported && 1 == getLayoutDirection();
    }

    private int getPaddingWidth() {
        int widthPadding = Math.max(0, getPaddingLeft()) + Math.max(0, getPaddingRight());
        int rtlPadding = Math.max(0, getPaddingStart()) + Math.max(0, getPaddingEnd());
        if (rtlPadding > 0) {
            return rtlPadding;
        }
        return widthPadding;
    }

    protected void setSelfDimensionBehaviour(ConstraintWidgetContainer layout, int widthMode, int widthSize, int heightMode, int heightSize) {
        int heightPadding = this.mMeasurer.mPaddingHeight;
        int widthPadding = this.mMeasurer.mPaddingWidth;
        ConstraintWidget.DimensionBehaviour widthBehaviour = ConstraintWidget.DimensionBehaviour.FIXED;
        ConstraintWidget.DimensionBehaviour heightBehaviour = ConstraintWidget.DimensionBehaviour.FIXED;
        int desiredWidth = 0;
        int desiredHeight = 0;
        int childCount = getChildCount();
        switch (widthMode) {
            case Integer.MIN_VALUE:
                widthBehaviour = ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
                desiredWidth = widthSize;
                if (childCount == 0) {
                    desiredWidth = Math.max(0, this.mMinWidth);
                }
                break;
            case 0:
                widthBehaviour = ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
                if (childCount == 0) {
                    desiredWidth = Math.max(0, this.mMinWidth);
                }
                break;
            case BasicMeasure.EXACTLY /* 1073741824 */:
                desiredWidth = Math.min(this.mMaxWidth - widthPadding, widthSize);
                break;
        }
        switch (heightMode) {
            case Integer.MIN_VALUE:
                heightBehaviour = ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
                desiredHeight = heightSize;
                if (childCount == 0) {
                    desiredHeight = Math.max(0, this.mMinHeight);
                }
                break;
            case 0:
                heightBehaviour = ConstraintWidget.DimensionBehaviour.WRAP_CONTENT;
                if (childCount == 0) {
                    desiredHeight = Math.max(0, this.mMinHeight);
                }
                break;
            case BasicMeasure.EXACTLY /* 1073741824 */:
                desiredHeight = Math.min(this.mMaxHeight - heightPadding, heightSize);
                break;
        }
        if (desiredWidth != layout.getWidth() || desiredHeight != layout.getHeight()) {
            layout.invalidateMeasures();
        }
        layout.setX(0);
        layout.setY(0);
        layout.setMaxWidth(this.mMaxWidth - widthPadding);
        layout.setMaxHeight(this.mMaxHeight - heightPadding);
        layout.setMinWidth(0);
        layout.setMinHeight(0);
        layout.setHorizontalDimensionBehaviour(widthBehaviour);
        layout.setWidth(desiredWidth);
        layout.setVerticalDimensionBehaviour(heightBehaviour);
        layout.setHeight(desiredHeight);
        layout.setMinWidth(this.mMinWidth - widthPadding);
        layout.setMinHeight(this.mMinHeight - heightPadding);
    }

    public void setState(int id, int screenWidth, int screenHeight) {
        if (this.mConstraintLayoutSpec != null) {
            this.mConstraintLayoutSpec.updateConstraints(id, screenWidth, screenHeight);
        }
    }

    @Override // android.view.ViewGroup, android.view.View
    protected void onLayout(boolean changed, int left, int top, int right, int bottom) {
        if (this.mMetrics != null) {
            this.mMetrics.mNumberOfLayouts++;
        }
        int widgetsCount = getChildCount();
        boolean isInEditMode = isInEditMode();
        for (int i = 0; i < widgetsCount; i++) {
            View child = getChildAt(i);
            LayoutParams params = (LayoutParams) child.getLayoutParams();
            ConstraintWidget widget = params.mWidget;
            if ((child.getVisibility() != 8 || params.mIsGuideline || params.mIsHelper || params.mIsVirtualGroup || isInEditMode) && !params.mIsInPlaceholder) {
                int l = widget.getX();
                int t = widget.getY();
                int r = widget.getWidth() + l;
                int b = widget.getHeight() + t;
                child.layout(l, t, r, b);
                if (child instanceof Placeholder) {
                    Placeholder holder = (Placeholder) child;
                    View content = holder.getContent();
                    if (content != null) {
                        content.setVisibility(0);
                        content.layout(l, t, r, b);
                    }
                }
            }
        }
        int helperCount = this.mConstraintHelpers.size();
        if (helperCount > 0) {
            for (int i2 = 0; i2 < helperCount; i2++) {
                ConstraintHelper helper = this.mConstraintHelpers.get(i2);
                helper.updatePostLayout(this);
            }
        }
    }

    public void setOptimizationLevel(int level) {
        this.mOptimizationLevel = level;
        this.mLayoutWidget.setOptimizationLevel(level);
    }

    public int getOptimizationLevel() {
        return this.mLayoutWidget.getOptimizationLevel();
    }

    @Override // android.view.ViewGroup
    public LayoutParams generateLayoutParams(AttributeSet attrs) {
        return new LayoutParams(getContext(), attrs);
    }

    /* JADX INFO: Access modifiers changed from: protected */
    @Override // android.view.ViewGroup
    public LayoutParams generateDefaultLayoutParams() {
        return new LayoutParams(-2, -2);
    }

    @Override // android.view.ViewGroup
    protected ViewGroup.LayoutParams generateLayoutParams(ViewGroup.LayoutParams p) {
        return new LayoutParams(p);
    }

    @Override // android.view.ViewGroup
    protected boolean checkLayoutParams(ViewGroup.LayoutParams p) {
        return p instanceof LayoutParams;
    }

    public void setConstraintSet(ConstraintSet set) {
        this.mConstraintSet = set;
    }

    public View getViewById(int id) {
        return this.mChildrenByIds.get(id);
    }

    @Override // android.view.ViewGroup, android.view.View
    protected void dispatchDraw(Canvas canvas) {
        Object tag;
        int helperCount;
        ConstraintLayout constraintLayout = this;
        if (constraintLayout.mConstraintHelpers != null && (helperCount = constraintLayout.mConstraintHelpers.size()) > 0) {
            for (int i = 0; i < helperCount; i++) {
                ConstraintHelper helper = constraintLayout.mConstraintHelpers.get(i);
                helper.updatePreDraw(constraintLayout);
            }
        }
        super.dispatchDraw(canvas);
        if (constraintLayout.isInEditMode()) {
            float cw = constraintLayout.getWidth();
            float ch = constraintLayout.getHeight();
            int count = constraintLayout.getChildCount();
            int i2 = 0;
            while (i2 < count) {
                View child = constraintLayout.getChildAt(i2);
                if (child.getVisibility() != 8 && (tag = child.getTag()) != null && (tag instanceof String)) {
                    String coordinates = (String) tag;
                    String[] split = coordinates.split(",");
                    if (split.length == 4) {
                        int x = (int) ((Integer.parseInt(split[0]) / 1080.0f) * cw);
                        int y = (int) ((Integer.parseInt(split[1]) / 1920.0f) * ch);
                        int w = (int) ((Integer.parseInt(split[2]) / 1080.0f) * cw);
                        int h = (int) ((Integer.parseInt(split[3]) / 1920.0f) * ch);
                        Paint paint = new Paint();
                        paint.setColor(SupportMenu.CATEGORY_MASK);
                        canvas.drawLine(x, y, x + w, y, paint);
                        canvas.drawLine(x + w, y, x + w, y + h, paint);
                        canvas.drawLine(x + w, y + h, x, y + h, paint);
                        canvas.drawLine(x, y + h, x, y, paint);
                        paint.setColor(-16711936);
                        canvas.drawLine(x, y, x + w, y + h, paint);
                        canvas.drawLine(x, y + h, x + w, y, paint);
                    }
                }
                i2++;
                constraintLayout = this;
            }
        }
    }

    public void setOnConstraintsChanged(ConstraintsChangedListener constraintsChangedListener) {
        if (this.mConstraintLayoutSpec != null) {
            this.mConstraintLayoutSpec.setOnConstraintsChanged(constraintsChangedListener);
        }
    }

    public void loadLayoutDescription(int layoutDescription) {
        if (layoutDescription != 0) {
            try {
                this.mConstraintLayoutSpec = new ConstraintLayoutStates(getContext(), this, layoutDescription);
                return;
            } catch (Resources.NotFoundException e) {
                this.mConstraintLayoutSpec = null;
                return;
            }
        }
        this.mConstraintLayoutSpec = null;
    }

    public static class LayoutParams extends ViewGroup.MarginLayoutParams {
        public static final int BASELINE = 5;
        public static final int BOTTOM = 4;
        public static final int CHAIN_PACKED = 2;
        public static final int CHAIN_SPREAD = 0;
        public static final int CHAIN_SPREAD_INSIDE = 1;
        public static final int CIRCLE = 8;
        public static final int END = 7;
        public static final int GONE_UNSET = Integer.MIN_VALUE;
        public static final int HORIZONTAL = 0;
        public static final int LEFT = 1;
        public static final int MATCH_CONSTRAINT = 0;
        public static final int MATCH_CONSTRAINT_PERCENT = 2;
        public static final int MATCH_CONSTRAINT_SPREAD = 0;
        public static final int MATCH_CONSTRAINT_WRAP = 1;
        public static final int PARENT_ID = 0;
        public static final int RIGHT = 2;
        public static final int START = 6;
        public static final int TOP = 3;
        public static final int UNSET = -1;
        public static final int VERTICAL = 1;
        public static final int WRAP_BEHAVIOR_HORIZONTAL_ONLY = 1;
        public static final int WRAP_BEHAVIOR_INCLUDED = 0;
        public static final int WRAP_BEHAVIOR_SKIPPED = 3;
        public static final int WRAP_BEHAVIOR_VERTICAL_ONLY = 2;
        public int baselineMargin;
        public int baselineToBaseline;
        public int baselineToBottom;
        public int baselineToTop;
        public int bottomToBottom;
        public int bottomToTop;
        public float circleAngle;
        public int circleConstraint;
        public int circleRadius;
        public boolean constrainedHeight;
        public boolean constrainedWidth;
        public String constraintTag;
        public String dimensionRatio;
        public int editorAbsoluteX;
        public int editorAbsoluteY;
        public int endToEnd;
        public int endToStart;
        public int goneBaselineMargin;
        public int goneBottomMargin;
        public int goneEndMargin;
        public int goneLeftMargin;
        public int goneRightMargin;
        public int goneStartMargin;
        public int goneTopMargin;
        public int guideBegin;
        public int guideEnd;
        public float guidePercent;
        public boolean guidelineUseRtl;
        public boolean helped;
        public float horizontalBias;
        public int horizontalChainStyle;
        public float horizontalWeight;
        public int leftToLeft;
        public int leftToRight;
        int mDimensionRatioSide;
        float mDimensionRatioValue;
        boolean mHeightSet;
        boolean mHorizontalDimensionFixed;
        boolean mIsGuideline;
        boolean mIsHelper;
        boolean mIsInPlaceholder;
        boolean mIsVirtualGroup;
        boolean mNeedsBaseline;
        int mResolveGoneLeftMargin;
        int mResolveGoneRightMargin;
        int mResolvedGuideBegin;
        int mResolvedGuideEnd;
        float mResolvedGuidePercent;
        float mResolvedHorizontalBias;
        int mResolvedLeftToLeft;
        int mResolvedLeftToRight;
        int mResolvedRightToLeft;
        int mResolvedRightToRight;
        boolean mVerticalDimensionFixed;
        ConstraintWidget mWidget;
        boolean mWidthSet;
        public int matchConstraintDefaultHeight;
        public int matchConstraintDefaultWidth;
        public int matchConstraintMaxHeight;
        public int matchConstraintMaxWidth;
        public int matchConstraintMinHeight;
        public int matchConstraintMinWidth;
        public float matchConstraintPercentHeight;
        public float matchConstraintPercentWidth;
        public int orientation;
        public int rightToLeft;
        public int rightToRight;
        public int startToEnd;
        public int startToStart;
        public int topToBottom;
        public int topToTop;
        public float verticalBias;
        public int verticalChainStyle;
        public float verticalWeight;
        public int wrapBehaviorInParent;

        public ConstraintWidget getConstraintWidget() {
            return this.mWidget;
        }

        public void setWidgetDebugName(String text) {
            this.mWidget.setDebugName(text);
        }

        public void reset() {
            if (this.mWidget != null) {
                this.mWidget.reset();
            }
        }

        public LayoutParams(ViewGroup.LayoutParams params) {
            super(params);
            this.guideBegin = -1;
            this.guideEnd = -1;
            this.guidePercent = -1.0f;
            this.guidelineUseRtl = true;
            this.leftToLeft = -1;
            this.leftToRight = -1;
            this.rightToLeft = -1;
            this.rightToRight = -1;
            this.topToTop = -1;
            this.topToBottom = -1;
            this.bottomToTop = -1;
            this.bottomToBottom = -1;
            this.baselineToBaseline = -1;
            this.baselineToTop = -1;
            this.baselineToBottom = -1;
            this.circleConstraint = -1;
            this.circleRadius = 0;
            this.circleAngle = 0.0f;
            this.startToEnd = -1;
            this.startToStart = -1;
            this.endToStart = -1;
            this.endToEnd = -1;
            this.goneLeftMargin = Integer.MIN_VALUE;
            this.goneTopMargin = Integer.MIN_VALUE;
            this.goneRightMargin = Integer.MIN_VALUE;
            this.goneBottomMargin = Integer.MIN_VALUE;
            this.goneStartMargin = Integer.MIN_VALUE;
            this.goneEndMargin = Integer.MIN_VALUE;
            this.goneBaselineMargin = Integer.MIN_VALUE;
            this.baselineMargin = 0;
            this.mWidthSet = true;
            this.mHeightSet = true;
            this.horizontalBias = 0.5f;
            this.verticalBias = 0.5f;
            this.dimensionRatio = null;
            this.mDimensionRatioValue = 0.0f;
            this.mDimensionRatioSide = 1;
            this.horizontalWeight = -1.0f;
            this.verticalWeight = -1.0f;
            this.horizontalChainStyle = 0;
            this.verticalChainStyle = 0;
            this.matchConstraintDefaultWidth = 0;
            this.matchConstraintDefaultHeight = 0;
            this.matchConstraintMinWidth = 0;
            this.matchConstraintMinHeight = 0;
            this.matchConstraintMaxWidth = 0;
            this.matchConstraintMaxHeight = 0;
            this.matchConstraintPercentWidth = 1.0f;
            this.matchConstraintPercentHeight = 1.0f;
            this.editorAbsoluteX = -1;
            this.editorAbsoluteY = -1;
            this.orientation = -1;
            this.constrainedWidth = false;
            this.constrainedHeight = false;
            this.constraintTag = null;
            this.wrapBehaviorInParent = 0;
            this.mHorizontalDimensionFixed = true;
            this.mVerticalDimensionFixed = true;
            this.mNeedsBaseline = false;
            this.mIsGuideline = false;
            this.mIsHelper = false;
            this.mIsInPlaceholder = false;
            this.mIsVirtualGroup = false;
            this.mResolvedLeftToLeft = -1;
            this.mResolvedLeftToRight = -1;
            this.mResolvedRightToLeft = -1;
            this.mResolvedRightToRight = -1;
            this.mResolveGoneLeftMargin = Integer.MIN_VALUE;
            this.mResolveGoneRightMargin = Integer.MIN_VALUE;
            this.mResolvedHorizontalBias = 0.5f;
            this.mWidget = new ConstraintWidget();
            this.helped = false;
            if (params instanceof ViewGroup.MarginLayoutParams) {
                ViewGroup.MarginLayoutParams marginSource = (ViewGroup.MarginLayoutParams) params;
                this.leftMargin = marginSource.leftMargin;
                this.rightMargin = marginSource.rightMargin;
                this.topMargin = marginSource.topMargin;
                this.bottomMargin = marginSource.bottomMargin;
                setMarginStart(marginSource.getMarginStart());
                setMarginEnd(marginSource.getMarginEnd());
            }
            if (!(params instanceof LayoutParams)) {
                return;
            }
            LayoutParams source = (LayoutParams) params;
            this.guideBegin = source.guideBegin;
            this.guideEnd = source.guideEnd;
            this.guidePercent = source.guidePercent;
            this.guidelineUseRtl = source.guidelineUseRtl;
            this.leftToLeft = source.leftToLeft;
            this.leftToRight = source.leftToRight;
            this.rightToLeft = source.rightToLeft;
            this.rightToRight = source.rightToRight;
            this.topToTop = source.topToTop;
            this.topToBottom = source.topToBottom;
            this.bottomToTop = source.bottomToTop;
            this.bottomToBottom = source.bottomToBottom;
            this.baselineToBaseline = source.baselineToBaseline;
            this.baselineToTop = source.baselineToTop;
            this.baselineToBottom = source.baselineToBottom;
            this.circleConstraint = source.circleConstraint;
            this.circleRadius = source.circleRadius;
            this.circleAngle = source.circleAngle;
            this.startToEnd = source.startToEnd;
            this.startToStart = source.startToStart;
            this.endToStart = source.endToStart;
            this.endToEnd = source.endToEnd;
            this.goneLeftMargin = source.goneLeftMargin;
            this.goneTopMargin = source.goneTopMargin;
            this.goneRightMargin = source.goneRightMargin;
            this.goneBottomMargin = source.goneBottomMargin;
            this.goneStartMargin = source.goneStartMargin;
            this.goneEndMargin = source.goneEndMargin;
            this.goneBaselineMargin = source.goneBaselineMargin;
            this.baselineMargin = source.baselineMargin;
            this.horizontalBias = source.horizontalBias;
            this.verticalBias = source.verticalBias;
            this.dimensionRatio = source.dimensionRatio;
            this.mDimensionRatioValue = source.mDimensionRatioValue;
            this.mDimensionRatioSide = source.mDimensionRatioSide;
            this.horizontalWeight = source.horizontalWeight;
            this.verticalWeight = source.verticalWeight;
            this.horizontalChainStyle = source.horizontalChainStyle;
            this.verticalChainStyle = source.verticalChainStyle;
            this.constrainedWidth = source.constrainedWidth;
            this.constrainedHeight = source.constrainedHeight;
            this.matchConstraintDefaultWidth = source.matchConstraintDefaultWidth;
            this.matchConstraintDefaultHeight = source.matchConstraintDefaultHeight;
            this.matchConstraintMinWidth = source.matchConstraintMinWidth;
            this.matchConstraintMaxWidth = source.matchConstraintMaxWidth;
            this.matchConstraintMinHeight = source.matchConstraintMinHeight;
            this.matchConstraintMaxHeight = source.matchConstraintMaxHeight;
            this.matchConstraintPercentWidth = source.matchConstraintPercentWidth;
            this.matchConstraintPercentHeight = source.matchConstraintPercentHeight;
            this.editorAbsoluteX = source.editorAbsoluteX;
            this.editorAbsoluteY = source.editorAbsoluteY;
            this.orientation = source.orientation;
            this.mHorizontalDimensionFixed = source.mHorizontalDimensionFixed;
            this.mVerticalDimensionFixed = source.mVerticalDimensionFixed;
            this.mNeedsBaseline = source.mNeedsBaseline;
            this.mIsGuideline = source.mIsGuideline;
            this.mResolvedLeftToLeft = source.mResolvedLeftToLeft;
            this.mResolvedLeftToRight = source.mResolvedLeftToRight;
            this.mResolvedRightToLeft = source.mResolvedRightToLeft;
            this.mResolvedRightToRight = source.mResolvedRightToRight;
            this.mResolveGoneLeftMargin = source.mResolveGoneLeftMargin;
            this.mResolveGoneRightMargin = source.mResolveGoneRightMargin;
            this.mResolvedHorizontalBias = source.mResolvedHorizontalBias;
            this.constraintTag = source.constraintTag;
            this.wrapBehaviorInParent = source.wrapBehaviorInParent;
            this.mWidget = source.mWidget;
            this.mWidthSet = source.mWidthSet;
            this.mHeightSet = source.mHeightSet;
        }

        private static class Table {
            public static final int ANDROID_ORIENTATION = 1;
            public static final int GUIDELINE_USE_RTL = 67;
            public static final int LAYOUT_CONSTRAINED_HEIGHT = 28;
            public static final int LAYOUT_CONSTRAINED_WIDTH = 27;
            public static final int LAYOUT_CONSTRAINT_BASELINE_CREATOR = 43;
            public static final int LAYOUT_CONSTRAINT_BASELINE_TO_BASELINE_OF = 16;
            public static final int LAYOUT_CONSTRAINT_BASELINE_TO_BOTTOM_OF = 53;
            public static final int LAYOUT_CONSTRAINT_BASELINE_TO_TOP_OF = 52;
            public static final int LAYOUT_CONSTRAINT_BOTTOM_CREATOR = 42;
            public static final int LAYOUT_CONSTRAINT_BOTTOM_TO_BOTTOM_OF = 15;
            public static final int LAYOUT_CONSTRAINT_BOTTOM_TO_TOP_OF = 14;
            public static final int LAYOUT_CONSTRAINT_CIRCLE = 2;
            public static final int LAYOUT_CONSTRAINT_CIRCLE_ANGLE = 4;
            public static final int LAYOUT_CONSTRAINT_CIRCLE_RADIUS = 3;
            public static final int LAYOUT_CONSTRAINT_DIMENSION_RATIO = 44;
            public static final int LAYOUT_CONSTRAINT_END_TO_END_OF = 20;
            public static final int LAYOUT_CONSTRAINT_END_TO_START_OF = 19;
            public static final int LAYOUT_CONSTRAINT_GUIDE_BEGIN = 5;
            public static final int LAYOUT_CONSTRAINT_GUIDE_END = 6;
            public static final int LAYOUT_CONSTRAINT_GUIDE_PERCENT = 7;
            public static final int LAYOUT_CONSTRAINT_HEIGHT = 65;
            public static final int LAYOUT_CONSTRAINT_HEIGHT_DEFAULT = 32;
            public static final int LAYOUT_CONSTRAINT_HEIGHT_MAX = 37;
            public static final int LAYOUT_CONSTRAINT_HEIGHT_MIN = 36;
            public static final int LAYOUT_CONSTRAINT_HEIGHT_PERCENT = 38;
            public static final int LAYOUT_CONSTRAINT_HORIZONTAL_BIAS = 29;
            public static final int LAYOUT_CONSTRAINT_HORIZONTAL_CHAINSTYLE = 47;
            public static final int LAYOUT_CONSTRAINT_HORIZONTAL_WEIGHT = 45;
            public static final int LAYOUT_CONSTRAINT_LEFT_CREATOR = 39;
            public static final int LAYOUT_CONSTRAINT_LEFT_TO_LEFT_OF = 8;
            public static final int LAYOUT_CONSTRAINT_LEFT_TO_RIGHT_OF = 9;
            public static final int LAYOUT_CONSTRAINT_RIGHT_CREATOR = 41;
            public static final int LAYOUT_CONSTRAINT_RIGHT_TO_LEFT_OF = 10;
            public static final int LAYOUT_CONSTRAINT_RIGHT_TO_RIGHT_OF = 11;
            public static final int LAYOUT_CONSTRAINT_START_TO_END_OF = 17;
            public static final int LAYOUT_CONSTRAINT_START_TO_START_OF = 18;
            public static final int LAYOUT_CONSTRAINT_TAG = 51;
            public static final int LAYOUT_CONSTRAINT_TOP_CREATOR = 40;
            public static final int LAYOUT_CONSTRAINT_TOP_TO_BOTTOM_OF = 13;
            public static final int LAYOUT_CONSTRAINT_TOP_TO_TOP_OF = 12;
            public static final int LAYOUT_CONSTRAINT_VERTICAL_BIAS = 30;
            public static final int LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE = 48;
            public static final int LAYOUT_CONSTRAINT_VERTICAL_WEIGHT = 46;
            public static final int LAYOUT_CONSTRAINT_WIDTH = 64;
            public static final int LAYOUT_CONSTRAINT_WIDTH_DEFAULT = 31;
            public static final int LAYOUT_CONSTRAINT_WIDTH_MAX = 34;
            public static final int LAYOUT_CONSTRAINT_WIDTH_MIN = 33;
            public static final int LAYOUT_CONSTRAINT_WIDTH_PERCENT = 35;
            public static final int LAYOUT_EDITOR_ABSOLUTEX = 49;
            public static final int LAYOUT_EDITOR_ABSOLUTEY = 50;
            public static final int LAYOUT_GONE_MARGIN_BASELINE = 55;
            public static final int LAYOUT_GONE_MARGIN_BOTTOM = 24;
            public static final int LAYOUT_GONE_MARGIN_END = 26;
            public static final int LAYOUT_GONE_MARGIN_LEFT = 21;
            public static final int LAYOUT_GONE_MARGIN_RIGHT = 23;
            public static final int LAYOUT_GONE_MARGIN_START = 25;
            public static final int LAYOUT_GONE_MARGIN_TOP = 22;
            public static final int LAYOUT_MARGIN_BASELINE = 54;
            public static final int LAYOUT_WRAP_BEHAVIOR_IN_PARENT = 66;
            public static final int UNUSED = 0;
            public static final SparseIntArray sMap = new SparseIntArray();

            private Table() {
            }

            static {
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintWidth, 64);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHeight, 65);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintLeft_toLeftOf, 8);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintLeft_toRightOf, 9);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintRight_toLeftOf, 10);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintRight_toRightOf, 11);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintTop_toTopOf, 12);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintTop_toBottomOf, 13);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBottom_toTopOf, 14);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBottom_toBottomOf, 15);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBaseline_toBaselineOf, 16);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBaseline_toTopOf, 52);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBaseline_toBottomOf, 53);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintCircle, 2);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintCircleRadius, 3);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintCircleAngle, 4);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_editor_absoluteX, 49);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_editor_absoluteY, 50);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintGuide_begin, 5);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintGuide_end, 6);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintGuide_percent, 7);
                sMap.append(R.styleable.ConstraintLayout_Layout_guidelineUseRtl, 67);
                sMap.append(R.styleable.ConstraintLayout_Layout_android_orientation, 1);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintStart_toEndOf, 17);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintStart_toStartOf, 18);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintEnd_toStartOf, 19);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintEnd_toEndOf, 20);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginLeft, 21);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginTop, 22);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginRight, 23);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginBottom, 24);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginStart, 25);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginEnd, 26);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_goneMarginBaseline, 55);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_marginBaseline, 54);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHorizontal_bias, 29);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintVertical_bias, 30);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintDimensionRatio, 44);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHorizontal_weight, 45);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintVertical_weight, 46);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHorizontal_chainStyle, 47);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintVertical_chainStyle, 48);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constrainedWidth, 27);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constrainedHeight, 28);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintWidth_default, 31);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHeight_default, 32);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintWidth_min, 33);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintWidth_max, 34);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintWidth_percent, 35);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHeight_min, 36);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHeight_max, 37);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintHeight_percent, 38);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintLeft_creator, 39);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintTop_creator, 40);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintRight_creator, 41);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBottom_creator, 42);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintBaseline_creator, 43);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_constraintTag, 51);
                sMap.append(R.styleable.ConstraintLayout_Layout_layout_wrapBehaviorInParent, 66);
            }
        }

        public LayoutParams(Context c, AttributeSet attrs) {
            super(c, attrs);
            this.guideBegin = -1;
            this.guideEnd = -1;
            this.guidePercent = -1.0f;
            this.guidelineUseRtl = true;
            this.leftToLeft = -1;
            this.leftToRight = -1;
            this.rightToLeft = -1;
            this.rightToRight = -1;
            this.topToTop = -1;
            this.topToBottom = -1;
            this.bottomToTop = -1;
            this.bottomToBottom = -1;
            this.baselineToBaseline = -1;
            this.baselineToTop = -1;
            this.baselineToBottom = -1;
            this.circleConstraint = -1;
            this.circleRadius = 0;
            this.circleAngle = 0.0f;
            this.startToEnd = -1;
            this.startToStart = -1;
            this.endToStart = -1;
            this.endToEnd = -1;
            this.goneLeftMargin = Integer.MIN_VALUE;
            this.goneTopMargin = Integer.MIN_VALUE;
            this.goneRightMargin = Integer.MIN_VALUE;
            this.goneBottomMargin = Integer.MIN_VALUE;
            this.goneStartMargin = Integer.MIN_VALUE;
            this.goneEndMargin = Integer.MIN_VALUE;
            this.goneBaselineMargin = Integer.MIN_VALUE;
            this.baselineMargin = 0;
            this.mWidthSet = true;
            this.mHeightSet = true;
            this.horizontalBias = 0.5f;
            this.verticalBias = 0.5f;
            this.dimensionRatio = null;
            this.mDimensionRatioValue = 0.0f;
            this.mDimensionRatioSide = 1;
            this.horizontalWeight = -1.0f;
            this.verticalWeight = -1.0f;
            this.horizontalChainStyle = 0;
            this.verticalChainStyle = 0;
            this.matchConstraintDefaultWidth = 0;
            this.matchConstraintDefaultHeight = 0;
            this.matchConstraintMinWidth = 0;
            this.matchConstraintMinHeight = 0;
            this.matchConstraintMaxWidth = 0;
            this.matchConstraintMaxHeight = 0;
            this.matchConstraintPercentWidth = 1.0f;
            this.matchConstraintPercentHeight = 1.0f;
            this.editorAbsoluteX = -1;
            this.editorAbsoluteY = -1;
            this.orientation = -1;
            this.constrainedWidth = false;
            this.constrainedHeight = false;
            this.constraintTag = null;
            this.wrapBehaviorInParent = 0;
            this.mHorizontalDimensionFixed = true;
            this.mVerticalDimensionFixed = true;
            this.mNeedsBaseline = false;
            this.mIsGuideline = false;
            this.mIsHelper = false;
            this.mIsInPlaceholder = false;
            this.mIsVirtualGroup = false;
            this.mResolvedLeftToLeft = -1;
            this.mResolvedLeftToRight = -1;
            this.mResolvedRightToLeft = -1;
            this.mResolvedRightToRight = -1;
            this.mResolveGoneLeftMargin = Integer.MIN_VALUE;
            this.mResolveGoneRightMargin = Integer.MIN_VALUE;
            this.mResolvedHorizontalBias = 0.5f;
            this.mWidget = new ConstraintWidget();
            this.helped = false;
            TypedArray a = c.obtainStyledAttributes(attrs, R.styleable.ConstraintLayout_Layout);
            int n = a.getIndexCount();
            for (int i = 0; i < n; i++) {
                int attr = a.getIndex(i);
                int look = Table.sMap.get(attr);
                switch (look) {
                    case 1:
                        this.orientation = a.getInt(attr, this.orientation);
                        break;
                    case 2:
                        this.circleConstraint = a.getResourceId(attr, this.circleConstraint);
                        if (this.circleConstraint == -1) {
                            this.circleConstraint = a.getInt(attr, -1);
                        }
                        break;
                    case 3:
                        this.circleRadius = a.getDimensionPixelSize(attr, this.circleRadius);
                        break;
                    case 4:
                        this.circleAngle = a.getFloat(attr, this.circleAngle) % 360.0f;
                        if (this.circleAngle < 0.0f) {
                            this.circleAngle = (360.0f - this.circleAngle) % 360.0f;
                        }
                        break;
                    case 5:
                        this.guideBegin = a.getDimensionPixelOffset(attr, this.guideBegin);
                        break;
                    case 6:
                        this.guideEnd = a.getDimensionPixelOffset(attr, this.guideEnd);
                        break;
                    case 7:
                        this.guidePercent = a.getFloat(attr, this.guidePercent);
                        break;
                    case 8:
                        this.leftToLeft = a.getResourceId(attr, this.leftToLeft);
                        if (this.leftToLeft == -1) {
                            this.leftToLeft = a.getInt(attr, -1);
                        }
                        break;
                    case 9:
                        this.leftToRight = a.getResourceId(attr, this.leftToRight);
                        if (this.leftToRight == -1) {
                            this.leftToRight = a.getInt(attr, -1);
                        }
                        break;
                    case 10:
                        this.rightToLeft = a.getResourceId(attr, this.rightToLeft);
                        if (this.rightToLeft == -1) {
                            this.rightToLeft = a.getInt(attr, -1);
                        }
                        break;
                    case 11:
                        this.rightToRight = a.getResourceId(attr, this.rightToRight);
                        if (this.rightToRight == -1) {
                            this.rightToRight = a.getInt(attr, -1);
                        }
                        break;
                    case 12:
                        this.topToTop = a.getResourceId(attr, this.topToTop);
                        if (this.topToTop == -1) {
                            this.topToTop = a.getInt(attr, -1);
                        }
                        break;
                    case 13:
                        this.topToBottom = a.getResourceId(attr, this.topToBottom);
                        if (this.topToBottom == -1) {
                            this.topToBottom = a.getInt(attr, -1);
                        }
                        break;
                    case 14:
                        this.bottomToTop = a.getResourceId(attr, this.bottomToTop);
                        if (this.bottomToTop == -1) {
                            this.bottomToTop = a.getInt(attr, -1);
                        }
                        break;
                    case 15:
                        this.bottomToBottom = a.getResourceId(attr, this.bottomToBottom);
                        if (this.bottomToBottom == -1) {
                            this.bottomToBottom = a.getInt(attr, -1);
                        }
                        break;
                    case 16:
                        this.baselineToBaseline = a.getResourceId(attr, this.baselineToBaseline);
                        if (this.baselineToBaseline == -1) {
                            this.baselineToBaseline = a.getInt(attr, -1);
                        }
                        break;
                    case 17:
                        this.startToEnd = a.getResourceId(attr, this.startToEnd);
                        if (this.startToEnd == -1) {
                            this.startToEnd = a.getInt(attr, -1);
                        }
                        break;
                    case 18:
                        this.startToStart = a.getResourceId(attr, this.startToStart);
                        if (this.startToStart == -1) {
                            this.startToStart = a.getInt(attr, -1);
                        }
                        break;
                    case 19:
                        this.endToStart = a.getResourceId(attr, this.endToStart);
                        if (this.endToStart == -1) {
                            this.endToStart = a.getInt(attr, -1);
                        }
                        break;
                    case 20:
                        this.endToEnd = a.getResourceId(attr, this.endToEnd);
                        if (this.endToEnd == -1) {
                            this.endToEnd = a.getInt(attr, -1);
                        }
                        break;
                    case 21:
                        this.goneLeftMargin = a.getDimensionPixelSize(attr, this.goneLeftMargin);
                        break;
                    case 22:
                        this.goneTopMargin = a.getDimensionPixelSize(attr, this.goneTopMargin);
                        break;
                    case 23:
                        this.goneRightMargin = a.getDimensionPixelSize(attr, this.goneRightMargin);
                        break;
                    case 24:
                        this.goneBottomMargin = a.getDimensionPixelSize(attr, this.goneBottomMargin);
                        break;
                    case 25:
                        this.goneStartMargin = a.getDimensionPixelSize(attr, this.goneStartMargin);
                        break;
                    case 26:
                        this.goneEndMargin = a.getDimensionPixelSize(attr, this.goneEndMargin);
                        break;
                    case 27:
                        this.constrainedWidth = a.getBoolean(attr, this.constrainedWidth);
                        break;
                    case 28:
                        this.constrainedHeight = a.getBoolean(attr, this.constrainedHeight);
                        break;
                    case Table.LAYOUT_CONSTRAINT_HORIZONTAL_BIAS /* 29 */:
                        this.horizontalBias = a.getFloat(attr, this.horizontalBias);
                        break;
                    case 30:
                        this.verticalBias = a.getFloat(attr, this.verticalBias);
                        break;
                    case Table.LAYOUT_CONSTRAINT_WIDTH_DEFAULT /* 31 */:
                        this.matchConstraintDefaultWidth = a.getInt(attr, 0);
                        if (this.matchConstraintDefaultWidth == 1) {
                            Log.e(ConstraintLayout.TAG, "layout_constraintWidth_default=\"wrap\" is deprecated.\nUse layout_width=\"WRAP_CONTENT\" and layout_constrainedWidth=\"true\" instead.");
                        }
                        break;
                    case 32:
                        this.matchConstraintDefaultHeight = a.getInt(attr, 0);
                        if (this.matchConstraintDefaultHeight == 1) {
                            Log.e(ConstraintLayout.TAG, "layout_constraintHeight_default=\"wrap\" is deprecated.\nUse layout_height=\"WRAP_CONTENT\" and layout_constrainedHeight=\"true\" instead.");
                        }
                        break;
                    case 33:
                        try {
                            this.matchConstraintMinWidth = a.getDimensionPixelSize(attr, this.matchConstraintMinWidth);
                        } catch (Exception e) {
                            int value = a.getInt(attr, this.matchConstraintMinWidth);
                            if (value == -2) {
                                this.matchConstraintMinWidth = -2;
                            }
                        }
                        break;
                    case 34:
                        try {
                            this.matchConstraintMaxWidth = a.getDimensionPixelSize(attr, this.matchConstraintMaxWidth);
                        } catch (Exception e2) {
                            int value2 = a.getInt(attr, this.matchConstraintMaxWidth);
                            if (value2 == -2) {
                                this.matchConstraintMaxWidth = -2;
                            }
                        }
                        break;
                    case 35:
                        this.matchConstraintPercentWidth = Math.max(0.0f, a.getFloat(attr, this.matchConstraintPercentWidth));
                        this.matchConstraintDefaultWidth = 2;
                        break;
                    case 36:
                        try {
                            this.matchConstraintMinHeight = a.getDimensionPixelSize(attr, this.matchConstraintMinHeight);
                        } catch (Exception e3) {
                            int value3 = a.getInt(attr, this.matchConstraintMinHeight);
                            if (value3 == -2) {
                                this.matchConstraintMinHeight = -2;
                            }
                        }
                        break;
                    case 37:
                        try {
                            this.matchConstraintMaxHeight = a.getDimensionPixelSize(attr, this.matchConstraintMaxHeight);
                        } catch (Exception e4) {
                            int value4 = a.getInt(attr, this.matchConstraintMaxHeight);
                            if (value4 == -2) {
                                this.matchConstraintMaxHeight = -2;
                            }
                        }
                        break;
                    case 38:
                        this.matchConstraintPercentHeight = Math.max(0.0f, a.getFloat(attr, this.matchConstraintPercentHeight));
                        this.matchConstraintDefaultHeight = 2;
                        break;
                    case 44:
                        ConstraintSet.parseDimensionRatioString(this, a.getString(attr));
                        break;
                    case 45:
                        this.horizontalWeight = a.getFloat(attr, this.horizontalWeight);
                        break;
                    case 46:
                        this.verticalWeight = a.getFloat(attr, this.verticalWeight);
                        break;
                    case 47:
                        this.horizontalChainStyle = a.getInt(attr, 0);
                        break;
                    case Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE /* 48 */:
                        this.verticalChainStyle = a.getInt(attr, 0);
                        break;
                    case 49:
                        this.editorAbsoluteX = a.getDimensionPixelOffset(attr, this.editorAbsoluteX);
                        break;
                    case 50:
                        this.editorAbsoluteY = a.getDimensionPixelOffset(attr, this.editorAbsoluteY);
                        break;
                    case Table.LAYOUT_CONSTRAINT_TAG /* 51 */:
                        this.constraintTag = a.getString(attr);
                        break;
                    case Table.LAYOUT_CONSTRAINT_BASELINE_TO_TOP_OF /* 52 */:
                        this.baselineToTop = a.getResourceId(attr, this.baselineToTop);
                        if (this.baselineToTop == -1) {
                            this.baselineToTop = a.getInt(attr, -1);
                        }
                        break;
                    case Table.LAYOUT_CONSTRAINT_BASELINE_TO_BOTTOM_OF /* 53 */:
                        this.baselineToBottom = a.getResourceId(attr, this.baselineToBottom);
                        if (this.baselineToBottom == -1) {
                            this.baselineToBottom = a.getInt(attr, -1);
                        }
                        break;
                    case Table.LAYOUT_MARGIN_BASELINE /* 54 */:
                        this.baselineMargin = a.getDimensionPixelSize(attr, this.baselineMargin);
                        break;
                    case Table.LAYOUT_GONE_MARGIN_BASELINE /* 55 */:
                        this.goneBaselineMargin = a.getDimensionPixelSize(attr, this.goneBaselineMargin);
                        break;
                    case 64:
                        ConstraintSet.parseDimensionConstraints(this, a, attr, 0);
                        this.mWidthSet = true;
                        break;
                    case Table.LAYOUT_CONSTRAINT_HEIGHT /* 65 */:
                        ConstraintSet.parseDimensionConstraints(this, a, attr, 1);
                        this.mHeightSet = true;
                        break;
                    case Table.LAYOUT_WRAP_BEHAVIOR_IN_PARENT /* 66 */:
                        this.wrapBehaviorInParent = a.getInt(attr, this.wrapBehaviorInParent);
                        break;
                    case Table.GUIDELINE_USE_RTL /* 67 */:
                        this.guidelineUseRtl = a.getBoolean(attr, this.guidelineUseRtl);
                        break;
                }
            }
            a.recycle();
            validate();
        }

        public void validate() {
            this.mIsGuideline = false;
            this.mHorizontalDimensionFixed = true;
            this.mVerticalDimensionFixed = true;
            if (this.width == -2 && this.constrainedWidth) {
                this.mHorizontalDimensionFixed = false;
                if (this.matchConstraintDefaultWidth == 0) {
                    this.matchConstraintDefaultWidth = 1;
                }
            }
            if (this.height == -2 && this.constrainedHeight) {
                this.mVerticalDimensionFixed = false;
                if (this.matchConstraintDefaultHeight == 0) {
                    this.matchConstraintDefaultHeight = 1;
                }
            }
            if (this.width == 0 || this.width == -1) {
                this.mHorizontalDimensionFixed = false;
                if (this.width == 0 && this.matchConstraintDefaultWidth == 1) {
                    this.width = -2;
                    this.constrainedWidth = true;
                }
            }
            if (this.height == 0 || this.height == -1) {
                this.mVerticalDimensionFixed = false;
                if (this.height == 0 && this.matchConstraintDefaultHeight == 1) {
                    this.height = -2;
                    this.constrainedHeight = true;
                }
            }
            if (this.guidePercent != -1.0f || this.guideBegin != -1 || this.guideEnd != -1) {
                this.mIsGuideline = true;
                this.mHorizontalDimensionFixed = true;
                this.mVerticalDimensionFixed = true;
                if (!(this.mWidget instanceof androidx.constraintlayout.core.widgets.Guideline)) {
                    this.mWidget = new androidx.constraintlayout.core.widgets.Guideline();
                }
                ((androidx.constraintlayout.core.widgets.Guideline) this.mWidget).setOrientation(this.orientation);
            }
        }

        public LayoutParams(int width, int height) {
            super(width, height);
            this.guideBegin = -1;
            this.guideEnd = -1;
            this.guidePercent = -1.0f;
            this.guidelineUseRtl = true;
            this.leftToLeft = -1;
            this.leftToRight = -1;
            this.rightToLeft = -1;
            this.rightToRight = -1;
            this.topToTop = -1;
            this.topToBottom = -1;
            this.bottomToTop = -1;
            this.bottomToBottom = -1;
            this.baselineToBaseline = -1;
            this.baselineToTop = -1;
            this.baselineToBottom = -1;
            this.circleConstraint = -1;
            this.circleRadius = 0;
            this.circleAngle = 0.0f;
            this.startToEnd = -1;
            this.startToStart = -1;
            this.endToStart = -1;
            this.endToEnd = -1;
            this.goneLeftMargin = Integer.MIN_VALUE;
            this.goneTopMargin = Integer.MIN_VALUE;
            this.goneRightMargin = Integer.MIN_VALUE;
            this.goneBottomMargin = Integer.MIN_VALUE;
            this.goneStartMargin = Integer.MIN_VALUE;
            this.goneEndMargin = Integer.MIN_VALUE;
            this.goneBaselineMargin = Integer.MIN_VALUE;
            this.baselineMargin = 0;
            this.mWidthSet = true;
            this.mHeightSet = true;
            this.horizontalBias = 0.5f;
            this.verticalBias = 0.5f;
            this.dimensionRatio = null;
            this.mDimensionRatioValue = 0.0f;
            this.mDimensionRatioSide = 1;
            this.horizontalWeight = -1.0f;
            this.verticalWeight = -1.0f;
            this.horizontalChainStyle = 0;
            this.verticalChainStyle = 0;
            this.matchConstraintDefaultWidth = 0;
            this.matchConstraintDefaultHeight = 0;
            this.matchConstraintMinWidth = 0;
            this.matchConstraintMinHeight = 0;
            this.matchConstraintMaxWidth = 0;
            this.matchConstraintMaxHeight = 0;
            this.matchConstraintPercentWidth = 1.0f;
            this.matchConstraintPercentHeight = 1.0f;
            this.editorAbsoluteX = -1;
            this.editorAbsoluteY = -1;
            this.orientation = -1;
            this.constrainedWidth = false;
            this.constrainedHeight = false;
            this.constraintTag = null;
            this.wrapBehaviorInParent = 0;
            this.mHorizontalDimensionFixed = true;
            this.mVerticalDimensionFixed = true;
            this.mNeedsBaseline = false;
            this.mIsGuideline = false;
            this.mIsHelper = false;
            this.mIsInPlaceholder = false;
            this.mIsVirtualGroup = false;
            this.mResolvedLeftToLeft = -1;
            this.mResolvedLeftToRight = -1;
            this.mResolvedRightToLeft = -1;
            this.mResolvedRightToRight = -1;
            this.mResolveGoneLeftMargin = Integer.MIN_VALUE;
            this.mResolveGoneRightMargin = Integer.MIN_VALUE;
            this.mResolvedHorizontalBias = 0.5f;
            this.mWidget = new ConstraintWidget();
            this.helped = false;
        }

        @Override // android.view.ViewGroup.MarginLayoutParams, android.view.ViewGroup.LayoutParams
        public void resolveLayoutDirection(int layoutDirection) {
            int originalLeftMargin = this.leftMargin;
            int originalRightMargin = this.rightMargin;
            super.resolveLayoutDirection(layoutDirection);
            boolean isRtl = 1 == getLayoutDirection();
            this.mResolvedRightToLeft = -1;
            this.mResolvedRightToRight = -1;
            this.mResolvedLeftToLeft = -1;
            this.mResolvedLeftToRight = -1;
            this.mResolveGoneLeftMargin = -1;
            this.mResolveGoneRightMargin = -1;
            this.mResolveGoneLeftMargin = this.goneLeftMargin;
            this.mResolveGoneRightMargin = this.goneRightMargin;
            this.mResolvedHorizontalBias = this.horizontalBias;
            this.mResolvedGuideBegin = this.guideBegin;
            this.mResolvedGuideEnd = this.guideEnd;
            this.mResolvedGuidePercent = this.guidePercent;
            int i = this.startToEnd;
            if (isRtl) {
                boolean startEndDefined = false;
                if (i == -1) {
                    if (this.startToStart != -1) {
                        this.mResolvedRightToRight = this.startToStart;
                        startEndDefined = true;
                    }
                } else {
                    this.mResolvedRightToLeft = this.startToEnd;
                    startEndDefined = true;
                }
                if (this.endToStart != -1) {
                    this.mResolvedLeftToRight = this.endToStart;
                    startEndDefined = true;
                }
                if (this.endToEnd != -1) {
                    this.mResolvedLeftToLeft = this.endToEnd;
                    startEndDefined = true;
                }
                if (this.goneStartMargin != Integer.MIN_VALUE) {
                    this.mResolveGoneRightMargin = this.goneStartMargin;
                }
                if (this.goneEndMargin != Integer.MIN_VALUE) {
                    this.mResolveGoneLeftMargin = this.goneEndMargin;
                }
                if (startEndDefined) {
                    this.mResolvedHorizontalBias = 1.0f - this.horizontalBias;
                }
                if (this.mIsGuideline && this.orientation == 1 && this.guidelineUseRtl) {
                    if (this.guidePercent == -1.0f) {
                        if (this.guideBegin == -1) {
                            if (this.guideEnd != -1) {
                                this.mResolvedGuideBegin = this.guideEnd;
                                this.mResolvedGuideEnd = -1;
                                this.mResolvedGuidePercent = -1.0f;
                            }
                        } else {
                            this.mResolvedGuideEnd = this.guideBegin;
                            this.mResolvedGuideBegin = -1;
                            this.mResolvedGuidePercent = -1.0f;
                        }
                    } else {
                        this.mResolvedGuidePercent = 1.0f - this.guidePercent;
                        this.mResolvedGuideBegin = -1;
                        this.mResolvedGuideEnd = -1;
                    }
                }
            } else {
                if (i != -1) {
                    this.mResolvedLeftToRight = this.startToEnd;
                }
                if (this.startToStart != -1) {
                    this.mResolvedLeftToLeft = this.startToStart;
                }
                if (this.endToStart != -1) {
                    this.mResolvedRightToLeft = this.endToStart;
                }
                if (this.endToEnd != -1) {
                    this.mResolvedRightToRight = this.endToEnd;
                }
                if (this.goneStartMargin != Integer.MIN_VALUE) {
                    this.mResolveGoneLeftMargin = this.goneStartMargin;
                }
                if (this.goneEndMargin != Integer.MIN_VALUE) {
                    this.mResolveGoneRightMargin = this.goneEndMargin;
                }
            }
            if (this.endToStart == -1 && this.endToEnd == -1 && this.startToStart == -1 && this.startToEnd == -1) {
                if (this.rightToLeft == -1) {
                    if (this.rightToRight != -1) {
                        this.mResolvedRightToRight = this.rightToRight;
                        if (this.rightMargin <= 0 && originalRightMargin > 0) {
                            this.rightMargin = originalRightMargin;
                        }
                    }
                } else {
                    this.mResolvedRightToLeft = this.rightToLeft;
                    if (this.rightMargin <= 0 && originalRightMargin > 0) {
                        this.rightMargin = originalRightMargin;
                    }
                }
                if (this.leftToLeft == -1) {
                    if (this.leftToRight != -1) {
                        this.mResolvedLeftToRight = this.leftToRight;
                        if (this.leftMargin <= 0 && originalLeftMargin > 0) {
                            this.leftMargin = originalLeftMargin;
                            return;
                        }
                        return;
                    }
                    return;
                }
                this.mResolvedLeftToLeft = this.leftToLeft;
                if (this.leftMargin <= 0 && originalLeftMargin > 0) {
                    this.leftMargin = originalLeftMargin;
                }
            }
        }

        public String getConstraintTag() {
            return this.constraintTag;
        }
    }

    @Override // android.view.View, android.view.ViewParent
    public void requestLayout() {
        markHierarchyDirty();
        super.requestLayout();
    }

    @Override // android.view.View
    public void forceLayout() {
        markHierarchyDirty();
        super.forceLayout();
    }

    private void markHierarchyDirty() {
        this.mDirtyHierarchy = true;
        this.mLastMeasureWidth = -1;
        this.mLastMeasureHeight = -1;
        this.mLastMeasureWidthSize = -1;
        this.mLastMeasureHeightSize = -1;
        this.mLastMeasureWidthMode = 0;
        this.mLastMeasureHeightMode = 0;
    }

    @Override // android.view.ViewGroup
    public boolean shouldDelayChildPressedState() {
        return false;
    }

    public String getSceneString() {
        int id;
        StringBuilder ret = new StringBuilder();
        if (this.mLayoutWidget.stringId == null) {
            int id2 = getId();
            if (id2 != -1) {
                String str = getContext().getResources().getResourceEntryName(id2);
                this.mLayoutWidget.stringId = str;
            } else {
                this.mLayoutWidget.stringId = "parent";
            }
        }
        if (this.mLayoutWidget.getDebugName() == null) {
            this.mLayoutWidget.setDebugName(this.mLayoutWidget.stringId);
            Log.v(TAG, " setDebugName " + this.mLayoutWidget.getDebugName());
        }
        ArrayList<ConstraintWidget> children = this.mLayoutWidget.getChildren();
        for (ConstraintWidget child : children) {
            View v = (View) child.getCompanionWidget();
            if (v != null) {
                if (child.stringId == null && (id = v.getId()) != -1) {
                    String str2 = getContext().getResources().getResourceEntryName(id);
                    child.stringId = str2;
                }
                if (child.getDebugName() == null) {
                    child.setDebugName(child.stringId);
                    Log.v(TAG, " setDebugName " + child.getDebugName());
                }
            }
        }
        this.mLayoutWidget.getSceneString(ret);
        return ret.toString();
    }

    public void addValueModifier(ValueModifier modifier) {
        if (this.mModifiers == null) {
            this.mModifiers = new ArrayList<>();
        }
        this.mModifiers.add(modifier);
    }

    void removeValueModifier(ValueModifier modifier) {
        if (modifier == null) {
            return;
        }
        this.mModifiers.remove(modifier);
    }

    protected boolean dynamicUpdateConstraints(int widthMeasureSpec, int heightMeasureSpec) {
        if (this.mModifiers == null) {
            return false;
        }
        boolean dirty = false;
        int width = View.MeasureSpec.getSize(widthMeasureSpec);
        int height = View.MeasureSpec.getSize(heightMeasureSpec);
        for (ValueModifier m : this.mModifiers) {
            for (ConstraintWidget widget : this.mLayoutWidget.getChildren()) {
                View view = (View) widget.getCompanionWidget();
                int id = view.getId();
                LayoutParams layoutParams = (LayoutParams) view.getLayoutParams();
                dirty |= m.update(width, height, id, view, layoutParams);
            }
        }
        return dirty;
    }
}
