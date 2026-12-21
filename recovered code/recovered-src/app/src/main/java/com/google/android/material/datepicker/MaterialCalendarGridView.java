package com.google.android.material.datepicker;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import android.util.AttributeSet;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.widget.GridView;
import android.widget.ListAdapter;
import androidx.core.util.Pair;
import androidx.core.view.AccessibilityDelegateCompat;
import androidx.core.view.ViewCompat;
import androidx.core.view.accessibility.AccessibilityNodeInfoCompat;
import com.google.android.material.R;
import com.google.android.material.focus.FocusRingDrawable;
import com.google.android.material.internal.ViewUtils;
import java.util.Calendar;
import kotlinx.coroutines.internal.LockFreeTaskQueueCore;

/* JADX INFO: loaded from: classes.dex */
final class MaterialCalendarGridView extends GridView {
    private final Calendar dayCompute;
    private final boolean nestedScrollable;
    private MaterialCalendar.OnMonthNavigationListener onMonthNavigationListener;

    public MaterialCalendarGridView(Context context) {
        this(context, null);
    }

    public MaterialCalendarGridView(Context context, AttributeSet attrs) {
        this(context, attrs, 0);
    }

    public MaterialCalendarGridView(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        this.dayCompute = UtcDates.getUtcCalendar();
        if (MaterialDatePicker.isFullscreen(getContext())) {
            setNextFocusLeftId(R.id.cancel_button);
            setNextFocusRightId(R.id.confirm_button);
        }
        this.nestedScrollable = MaterialDatePicker.isNestedScrollable(getContext());
        ViewCompat.setAccessibilityDelegate(this, new AccessibilityDelegateCompat() { // from class: com.google.android.material.datepicker.MaterialCalendarGridView.1
            @Override // androidx.core.view.AccessibilityDelegateCompat
            public void onInitializeAccessibilityNodeInfo(View view, AccessibilityNodeInfoCompat accessibilityNodeInfoCompat) {
                super.onInitializeAccessibilityNodeInfo(view, accessibilityNodeInfoCompat);
                accessibilityNodeInfoCompat.setCollectionInfo(null);
            }
        });
    }

    @Override // android.widget.AbsListView, android.view.ViewGroup, android.view.View
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        getAdapter().notifyDataSetChanged();
        post(new Runnable() { // from class: com.google.android.material.datepicker.MaterialCalendarGridView$$ExternalSyntheticLambda0
            @Override // java.lang.Runnable
            public final void run() {
                this.f$0.m382x267001b4();
            }
        });
    }

    /* JADX INFO: renamed from: lambda$onAttachedToWindow$0$com-google-android-material-datepicker-MaterialCalendarGridView, reason: not valid java name */
    /* synthetic */ void m382x267001b4() {
        ensureFocusRingSelector(getAdapter());
    }

    void setOnMonthNavigationListener(MaterialCalendar.OnMonthNavigationListener onMonthNavigationListener) {
        this.onMonthNavigationListener = onMonthNavigationListener;
    }

    @Override // android.widget.GridView, android.widget.AdapterView
    public void setSelection(int position) {
        int firstValidDayPosition = getAdapter().findFirstValidDayPosition();
        super.setSelection(Math.max(position, firstValidDayPosition));
    }

    @Override // android.widget.GridView, android.widget.AbsListView, android.view.View, android.view.KeyEvent.Callback
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        int position = getSelectedItemPosition();
        if (position == -1) {
            return super.onKeyDown(keyCode, event);
        }
        boolean isRtl = ViewUtils.isLayoutRtl(this);
        switch (keyCode) {
            case 21:
                return handleHorizontalNavigation(position, isRtl);
            case 22:
                return handleHorizontalNavigation(position, !isRtl);
            case LockFreeTaskQueueCore.CLOSED_SHIFT /* 61 */:
                return handleTabNavigation(position, event);
            default:
                if (!super.onKeyDown(keyCode, event)) {
                    return false;
                }
                MonthAdapter adapter = getAdapter();
                int selectedPosition = getSelectedItemPosition();
                if (selectedPosition != -1 && !adapter.isDayPositionValid(selectedPosition)) {
                    return handleVerticalNavigationOnDisabledDay(keyCode, selectedPosition);
                }
                return true;
        }
    }

    boolean handleVerticalNavigationOnDisabledDay(int keyCode, int selectedPosition) {
        MonthAdapter adapter = getAdapter();
        if (trySelectNearestValidDayPosition(selectedPosition)) {
            return true;
        }
        if (19 == keyCode) {
            int previousPositionInColumn = selectedPosition - getNumColumns();
            while (previousPositionInColumn >= adapter.firstPositionInMonth()) {
                if (trySelectNearestValidDayPosition(previousPositionInColumn)) {
                    return true;
                }
                previousPositionInColumn -= getNumColumns();
            }
            return false;
        }
        if (keyCode == 20) {
            int nextPositionInColumn = getNumColumns() + selectedPosition;
            while (nextPositionInColumn <= adapter.lastPositionInMonth()) {
                if (trySelectNearestValidDayPosition(nextPositionInColumn)) {
                    return true;
                }
                nextPositionInColumn += getNumColumns();
            }
            return false;
        }
        return false;
    }

    private boolean trySelectNearestValidDayPosition(int position) {
        MonthAdapter adapter = getAdapter();
        int nearestPosition = adapter.findNearestValidDayPositionInRow(position);
        if (nearestPosition != -1) {
            setSelection(nearestPosition);
            return true;
        }
        return false;
    }

    private boolean handleHorizontalNavigation(int position, boolean forward) {
        int nextPosition;
        if (forward) {
            nextPosition = getAdapter().findNextValidDayPosition(position);
        } else {
            nextPosition = getAdapter().findPreviousValidDayPosition(position);
        }
        if (nextPosition != -1) {
            setSelection(nextPosition);
            return true;
        }
        if (!forward && this.onMonthNavigationListener != null) {
            return this.onMonthNavigationListener.onMonthNavigationPrevious();
        }
        if (!forward || this.onMonthNavigationListener == null) {
            return true;
        }
        return this.onMonthNavigationListener.onMonthNavigationNext();
    }

    private boolean handleTabNavigation(int position, KeyEvent event) {
        int nextPosition;
        if (event.isShiftPressed()) {
            nextPosition = getAdapter().findPreviousValidDayPosition(position);
        } else {
            nextPosition = getAdapter().findNextValidDayPosition(position);
        }
        if (nextPosition == -1) {
            return false;
        }
        setSelection(nextPosition);
        return true;
    }

    @Override // android.widget.GridView, android.widget.AdapterView
    public MonthAdapter getAdapter() {
        return (MonthAdapter) super.getAdapter();
    }

    @Override // android.widget.AdapterView
    public final void setAdapter(ListAdapter adapter) {
        if (!(adapter instanceof MonthAdapter)) {
            throw new IllegalArgumentException(String.format("%1$s must have its Adapter set to a %2$s", MaterialCalendarGridView.class.getCanonicalName(), MonthAdapter.class.getCanonicalName()));
        }
        super.setAdapter(adapter);
    }

    private void ensureFocusRingSelector(MonthAdapter monthAdapter) {
        Drawable selector = getSelector();
        if (selector instanceof FocusRingDrawable) {
            return;
        }
        Drawable drawable = FocusRingDrawable.wrap(getContext(), selector);
        if (drawable instanceof FocusRingDrawable) {
            FocusRingDrawable focusRingDrawable = (FocusRingDrawable) drawable;
            if (monthAdapter.calendarStyle != null) {
                focusRingDrawable.setFocusRingShapeAppearance(monthAdapter.calendarStyle.day.getItemShapeAppearanceModel());
            }
            setDrawSelectorOnTop(true);
            setSelector(focusRingDrawable);
        }
    }

    @Override // android.view.View
    protected final void onDraw(Canvas canvas) {
        int firstHighlightPosition;
        int rangeHighlightStart;
        int rangeHighlightStart2;
        int rangeHighlightEnd;
        int left;
        int width;
        MaterialCalendarGridView materialCalendarGridView = this;
        super.onDraw(canvas);
        MonthAdapter monthAdapter = materialCalendarGridView.getAdapter();
        DateSelector<?> dateSelector = monthAdapter.dateSelector;
        CalendarStyle calendarStyle = monthAdapter.calendarStyle;
        int firstVisiblePositionInMonth = Math.max(monthAdapter.firstPositionInMonth(), materialCalendarGridView.getFirstVisiblePosition());
        int lastVisiblePositionInMonth = Math.min(monthAdapter.lastPositionInMonth(), materialCalendarGridView.getLastVisiblePosition());
        Long firstOfMonth = monthAdapter.getItem(firstVisiblePositionInMonth);
        Long lastOfMonth = monthAdapter.getItem(lastVisiblePositionInMonth);
        for (Pair<Long, Long> range : dateSelector.getSelectedRanges()) {
            if (range.first == null) {
                materialCalendarGridView = this;
            } else if (range.second != null) {
                long startItem = range.first.longValue();
                long endItem = range.second.longValue();
                if (!skipMonth(firstOfMonth, lastOfMonth, Long.valueOf(startItem), Long.valueOf(endItem))) {
                    boolean isRtl = ViewUtils.isLayoutRtl(materialCalendarGridView);
                    DateSelector<?> dateSelector2 = dateSelector;
                    if (startItem < firstOfMonth.longValue()) {
                        firstHighlightPosition = firstVisiblePositionInMonth;
                        if (monthAdapter.isFirstInRow(firstHighlightPosition)) {
                            rangeHighlightStart = 0;
                        } else if (!isRtl) {
                            rangeHighlightStart = materialCalendarGridView.getChildAtPosition(firstHighlightPosition - 1).getRight();
                        } else {
                            rangeHighlightStart = materialCalendarGridView.getChildAtPosition(firstHighlightPosition - 1).getLeft();
                        }
                    } else {
                        materialCalendarGridView.dayCompute.setTimeInMillis(startItem);
                        firstHighlightPosition = monthAdapter.dayToPosition(materialCalendarGridView.dayCompute.get(5));
                        rangeHighlightStart = horizontalMidPoint(materialCalendarGridView.getChildAtPosition(firstHighlightPosition));
                    }
                    if (endItem > lastOfMonth.longValue()) {
                        int lastHighlightPosition = lastVisiblePositionInMonth;
                        rangeHighlightStart2 = lastHighlightPosition;
                        if (monthAdapter.isLastInRow(rangeHighlightStart2)) {
                            rangeHighlightEnd = materialCalendarGridView.getWidth();
                        } else if (!isRtl) {
                            rangeHighlightEnd = materialCalendarGridView.getChildAtPosition(rangeHighlightStart2).getRight();
                        } else {
                            rangeHighlightEnd = materialCalendarGridView.getChildAtPosition(rangeHighlightStart2).getLeft();
                        }
                    } else {
                        materialCalendarGridView.dayCompute.setTimeInMillis(endItem);
                        rangeHighlightStart2 = monthAdapter.dayToPosition(materialCalendarGridView.dayCompute.get(5));
                        rangeHighlightEnd = horizontalMidPoint(materialCalendarGridView.getChildAtPosition(rangeHighlightStart2));
                    }
                    int lastVisiblePositionInMonth2 = lastVisiblePositionInMonth;
                    int firstRow = (int) monthAdapter.getItemId(firstHighlightPosition);
                    int lastRow = (int) monthAdapter.getItemId(rangeHighlightStart2);
                    int bottom = firstRow;
                    while (bottom <= lastRow) {
                        MonthAdapter monthAdapter2 = monthAdapter;
                        int firstPositionInRow = bottom * materialCalendarGridView.getNumColumns();
                        int lastRow2 = lastRow;
                        int lastRow3 = (firstPositionInRow + materialCalendarGridView.getNumColumns()) - 1;
                        View firstView = materialCalendarGridView.getChildAtPosition(firstPositionInRow);
                        int top = firstView.getTop() + calendarStyle.day.getTopInset();
                        int row = bottom;
                        int bottom2 = firstView.getBottom() - calendarStyle.day.getBottomInset();
                        if (!isRtl) {
                            left = firstPositionInRow > firstHighlightPosition ? 0 : rangeHighlightStart;
                            width = rangeHighlightStart2 > lastRow3 ? getWidth() : rangeHighlightEnd;
                        } else {
                            left = rangeHighlightStart2 > lastRow3 ? 0 : rangeHighlightEnd;
                            width = firstPositionInRow > firstHighlightPosition ? getWidth() : rangeHighlightStart;
                        }
                        int firstPositionInRow2 = left;
                        int left2 = rangeHighlightStart2;
                        int lastHighlightPosition2 = width;
                        canvas.drawRect(firstPositionInRow2, top, lastHighlightPosition2, bottom2, calendarStyle.rangeFill);
                        bottom = row + 1;
                        materialCalendarGridView = this;
                        monthAdapter = monthAdapter2;
                        lastRow = lastRow2;
                        rangeHighlightStart2 = left2;
                    }
                    materialCalendarGridView = this;
                    dateSelector = dateSelector2;
                    firstVisiblePositionInMonth = firstVisiblePositionInMonth;
                    lastVisiblePositionInMonth = lastVisiblePositionInMonth2;
                }
            }
        }
    }

    @Override // android.widget.GridView, android.widget.AbsListView, android.view.View
    public void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        if (this.nestedScrollable) {
            int expandSpec = View.MeasureSpec.makeMeasureSpec(ViewCompat.MEASURED_SIZE_MASK, Integer.MIN_VALUE);
            super.onMeasure(widthMeasureSpec, expandSpec);
            ViewGroup.LayoutParams params = getLayoutParams();
            params.height = getMeasuredHeight();
            return;
        }
        super.onMeasure(widthMeasureSpec, heightMeasureSpec);
    }

    @Override // android.widget.GridView, android.widget.AbsListView, android.view.View
    protected void onFocusChanged(boolean gainFocus, int direction, Rect previouslyFocusedRect) {
        if (gainFocus) {
            gainFocus(direction, previouslyFocusedRect);
        } else {
            super.onFocusChanged(false, direction, previouslyFocusedRect);
        }
    }

    private void gainFocus(int direction, Rect previouslyFocusedRect) {
        int position = -1;
        if (direction == 33 || direction == 1) {
            position = getAdapter().findLastValidDayPosition();
        } else if (direction == 130 || direction == 2) {
            position = getAdapter().findFirstValidDayPosition();
        }
        if (position != -1) {
            setSelection(position);
        } else {
            super.onFocusChanged(true, direction, previouslyFocusedRect);
        }
    }

    private View getChildAtPosition(int position) {
        return getChildAt(position - getFirstVisiblePosition());
    }

    private static boolean skipMonth(Long firstOfMonth, Long lastOfMonth, Long startDay, Long endDay) {
        return firstOfMonth == null || lastOfMonth == null || startDay == null || endDay == null || startDay.longValue() > lastOfMonth.longValue() || endDay.longValue() < firstOfMonth.longValue();
    }

    private static int horizontalMidPoint(View view) {
        return view.getLeft() + (view.getWidth() / 2);
    }
}
