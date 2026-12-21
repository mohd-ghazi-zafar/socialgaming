package androidx.constraintlayout.core.widgets.analyzer;

import androidx.constraintlayout.core.widgets.ConstraintWidgetContainer;
import java.util.ArrayList;

/* JADX INFO: loaded from: classes.dex */
class RunGroup {
    public static final int BASELINE = 2;
    public static final int END = 1;
    public static final int START = 0;
    public static int index;
    int mDirection;
    WidgetRun mFirstRun;
    int mGroupIndex;
    WidgetRun mLastRun;
    public int position = 0;
    public boolean dual = false;
    ArrayList<WidgetRun> mRuns = new ArrayList<>();

    RunGroup(WidgetRun run, int dir) {
        this.mFirstRun = null;
        this.mLastRun = null;
        this.mGroupIndex = 0;
        this.mGroupIndex = index;
        index++;
        this.mFirstRun = run;
        this.mLastRun = run;
        this.mDirection = dir;
    }

    public void add(WidgetRun run) {
        this.mRuns.add(run);
        this.mLastRun = run;
    }

    private long traverseStart(DependencyNode node, long startPosition) {
        WidgetRun run = node.mRun;
        if (run instanceof HelperReferences) {
            return startPosition;
        }
        long position = startPosition;
        int count = node.mDependencies.size();
        for (int i = 0; i < count; i++) {
            Dependency dependency = node.mDependencies.get(i);
            if (dependency instanceof DependencyNode) {
                DependencyNode nextNode = (DependencyNode) dependency;
                if (nextNode.mRun != run) {
                    position = Math.max(position, traverseStart(nextNode, ((long) nextNode.mMargin) + startPosition));
                }
            }
        }
        if (node == run.start) {
            long dimension = run.getWrapDimension();
            return Math.max(Math.max(position, traverseStart(run.end, startPosition + dimension)), (startPosition + dimension) - ((long) run.end.mMargin));
        }
        return position;
    }

    private long traverseEnd(DependencyNode node, long startPosition) {
        WidgetRun run = node.mRun;
        if (run instanceof HelperReferences) {
            return startPosition;
        }
        long position = startPosition;
        int count = node.mDependencies.size();
        for (int i = 0; i < count; i++) {
            Dependency dependency = node.mDependencies.get(i);
            if (dependency instanceof DependencyNode) {
                DependencyNode nextNode = (DependencyNode) dependency;
                if (nextNode.mRun != run) {
                    position = Math.min(position, traverseEnd(nextNode, ((long) nextNode.mMargin) + startPosition));
                }
            }
        }
        if (node == run.end) {
            long dimension = run.getWrapDimension();
            return Math.min(Math.min(position, traverseEnd(run.start, startPosition - dimension)), (startPosition - dimension) - ((long) run.start.mMargin));
        }
        return position;
    }

    public long computeWrapSize(ConstraintWidgetContainer container, int orientation) {
        if (this.mFirstRun instanceof ChainRun) {
            ChainRun chainRun = (ChainRun) this.mFirstRun;
            if (chainRun.orientation != orientation) {
                return 0L;
            }
        } else {
            WidgetRun widgetRun = this.mFirstRun;
            if (orientation == 0) {
                if (!(widgetRun instanceof HorizontalWidgetRun)) {
                    return 0L;
                }
            } else if (!(widgetRun instanceof VerticalWidgetRun)) {
                return 0L;
            }
        }
        DependencyNode containerStart = orientation == 0 ? container.mHorizontalRun.start : container.mVerticalRun.start;
        DependencyNode containerEnd = orientation == 0 ? container.mHorizontalRun.end : container.mVerticalRun.end;
        boolean runWithStartTarget = this.mFirstRun.start.mTargets.contains(containerStart);
        boolean runWithEndTarget = this.mFirstRun.end.mTargets.contains(containerEnd);
        long dimension = this.mFirstRun.getWrapDimension();
        if (runWithStartTarget && runWithEndTarget) {
            long maxPosition = traverseStart(this.mFirstRun.start, 0L);
            long minPosition = traverseEnd(this.mFirstRun.end, 0L);
            long endGap = maxPosition - dimension;
            if (endGap >= (-this.mFirstRun.end.mMargin)) {
                endGap += (long) this.mFirstRun.end.mMargin;
            }
            long startGap = ((-minPosition) - dimension) - ((long) this.mFirstRun.start.mMargin);
            if (startGap >= this.mFirstRun.start.mMargin) {
                startGap -= (long) this.mFirstRun.start.mMargin;
            }
            float bias = this.mFirstRun.mWidget.getBiasPercent(orientation);
            long gap = 0;
            if (bias > 0.0f) {
                gap = (long) ((startGap / bias) + (endGap / (1.0f - bias)));
            }
            long runDimension = ((long) ((gap * bias) + 0.5f)) + dimension + ((long) ((gap * (1.0f - bias)) + 0.5f));
            return (((long) this.mFirstRun.start.mMargin) + runDimension) - ((long) this.mFirstRun.end.mMargin);
        }
        if (runWithStartTarget) {
            long maxPosition2 = traverseStart(this.mFirstRun.start, this.mFirstRun.start.mMargin);
            long runDimension2 = ((long) this.mFirstRun.start.mMargin) + dimension;
            return Math.max(maxPosition2, runDimension2);
        }
        WidgetRun widgetRun2 = this.mFirstRun;
        if (runWithEndTarget) {
            long minPosition2 = traverseEnd(widgetRun2.end, this.mFirstRun.end.mMargin);
            long runDimension3 = ((long) (-this.mFirstRun.end.mMargin)) + dimension;
            return Math.max(-minPosition2, runDimension3);
        }
        return (((long) widgetRun2.start.mMargin) + this.mFirstRun.getWrapDimension()) - ((long) this.mFirstRun.end.mMargin);
    }

    private boolean defineTerminalWidget(WidgetRun run, int orientation) {
        if (!run.mWidget.isTerminalWidget[orientation]) {
            return false;
        }
        for (Dependency dependency : run.start.mDependencies) {
            if (dependency instanceof DependencyNode) {
                DependencyNode node = (DependencyNode) dependency;
                if (node.mRun != run && node == node.mRun.start) {
                    if (run instanceof ChainRun) {
                        ChainRun chainRun = (ChainRun) run;
                        for (WidgetRun widgetChainRun : chainRun.mWidgets) {
                            defineTerminalWidget(widgetChainRun, orientation);
                        }
                    } else if (!(run instanceof HelperReferences)) {
                        run.mWidget.isTerminalWidget[orientation] = false;
                    }
                    defineTerminalWidget(node.mRun, orientation);
                }
            }
        }
        for (Dependency dependency2 : run.end.mDependencies) {
            if (dependency2 instanceof DependencyNode) {
                DependencyNode node2 = (DependencyNode) dependency2;
                if (node2.mRun != run && node2 == node2.mRun.start) {
                    if (run instanceof ChainRun) {
                        ChainRun chainRun2 = (ChainRun) run;
                        for (WidgetRun widgetChainRun2 : chainRun2.mWidgets) {
                            defineTerminalWidget(widgetChainRun2, orientation);
                        }
                    } else if (!(run instanceof HelperReferences)) {
                        run.mWidget.isTerminalWidget[orientation] = false;
                    }
                    defineTerminalWidget(node2.mRun, orientation);
                }
            }
        }
        return false;
    }

    public void defineTerminalWidgets(boolean horizontalCheck, boolean verticalCheck) {
        if (horizontalCheck && (this.mFirstRun instanceof HorizontalWidgetRun)) {
            defineTerminalWidget(this.mFirstRun, 0);
        }
        if (verticalCheck && (this.mFirstRun instanceof VerticalWidgetRun)) {
            defineTerminalWidget(this.mFirstRun, 1);
        }
    }
}
