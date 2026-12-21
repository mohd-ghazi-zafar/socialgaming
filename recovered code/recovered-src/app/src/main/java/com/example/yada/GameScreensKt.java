package com.example.yada;

import android.content.DialogInterface;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.drawable.GradientDrawable;
import android.text.TextUtils;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import com.google.android.material.card.MaterialCardViewHelper;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Iterator;
import java.util.List;
import kotlin.Metadata;
import kotlin.NoWhenBranchMatchedException;
import kotlin.Unit;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.functions.Function0;
import kotlin.jvm.functions.Function1;
import kotlin.jvm.internal.Intrinsics;
import kotlin.ranges.RangesKt;

/* JADX INFO: compiled from: GameScreens.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000|\n\u0000\n\u0002\u0010\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0010\b\n\u0000\n\u0002\u0010\u000b\n\u0000\n\u0002\u0010\u000e\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u0011\n\u0002\u0010\u0015\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0010\u0007\n\u0000\u001a\u001c\u0010\u0000\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0005\u001a\u00020\u0006H\u0000\u001a\u001c\u0010\u0007\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0005\u001a\u00020\bH\u0000\u001a\u001c\u0010\t\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0005\u001a\u00020\nH\u0000\u001a,\u0010\u000b\u001a\u00020\u0004*\u00020\u00022\u0006\u0010\f\u001a\u00020\r2\u0006\u0010\u000e\u001a\u00020\u000f2\u0006\u0010\u0010\u001a\u00020\u00112\u0006\u0010\u0012\u001a\u00020\u0011H\u0002\u001a4\u0010\u0013\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0014\u001a\u00020\u00152\u0006\u0010\u0016\u001a\u00020\u00112\u0006\u0010\u000e\u001a\u00020\u000f2\u0006\u0010\u0017\u001a\u00020\u0011H\u0002\u001a$\u0010\u0018\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0019\u001a\u00020\u00112\u0006\u0010\u001a\u001a\u00020\u001bH\u0002\u001a,\u0010\u001c\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042\u0006\u0010\u0014\u001a\u00020\u00152\u0006\u0010\u001d\u001a\u00020\u00112\u0006\u0010\u000e\u001a\u00020\u000fH\u0002\u001a\u0014\u0010\u001e\u001a\u00020\u0011*\u00020\u00022\u0006\u0010\u001f\u001a\u00020 H\u0002\u001a\f\u0010!\u001a\u00020\"*\u00020\u0002H\u0002\u001a0\u0010'\u001a\u00020\u00012\u0006\u0010(\u001a\u00020)2\u0006\u0010*\u001a\u00020+2\u0006\u0010,\u001a\u00020-2\u0006\u0010.\u001a\u00020\r2\u0006\u0010/\u001a\u000200H\u0002\"\u0016\u0010#\u001a\b\u0012\u0004\u0012\u00020%0$X\u0082\u0004¢\u0006\u0004\n\u0002\u0010&¨\u00061"}, d2 = {"renderDomino", "", "Lcom/example/yada/MainActivity;", "content", "Landroid/widget/LinearLayout;", "active", "Lcom/example/yada/DominoMatch;", "renderLudo", "Lcom/example/yada/LudoMatch;", "renderChess", "Lcom/example/yada/ChessMatch;", "players", "current", "", "withFriend", "", "first", "", "second", "gameHeader", "game", "Lcom/example/yada/Game;", "subtitle", "rules", "gameStatus", "title", "symbol", "Lcom/example/yada/Glyph;", "gameResult", "result", "tileDescription", "tile", "Lcom/example/yada/Tile;", "tileScroller", "Landroid/widget/HorizontalScrollView;", "pipPositions", "", "", "[[I", "drawPips", "canvas", "Landroid/graphics/Canvas;", "paint", "Landroid/graphics/Paint;", "area", "Landroid/graphics/RectF;", "value", "radius", "", "app"}, k = 2, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class GameScreensKt {
    private static final int[][] pipPositions = {new int[0], new int[]{4}, new int[]{0, 8}, new int[]{0, 4, 8}, new int[]{0, 2, 6, 8}, new int[]{0, 2, 4, 6, 8}, new int[]{0, 2, 3, 5, 6, 8}};

    /* JADX INFO: compiled from: GameScreens.kt */
    @Metadata(k = 3, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    public static final /* synthetic */ class WhenMappings {
        public static final /* synthetic */ int[] $EnumSwitchMapping$0;

        static {
            int[] iArr = new int[ChessOutcome.values().length];
            try {
                iArr[ChessOutcome.WHITE.ordinal()] = 1;
            } catch (NoSuchFieldError e) {
            }
            try {
                iArr[ChessOutcome.BLACK.ordinal()] = 2;
            } catch (NoSuchFieldError e2) {
            }
            try {
                iArr[ChessOutcome.STALEMATE.ordinal()] = 3;
            } catch (NoSuchFieldError e3) {
            }
            try {
                iArr[ChessOutcome.MATERIAL.ordinal()] = 4;
            } catch (NoSuchFieldError e4) {
            }
            try {
                iArr[ChessOutcome.REPETITION.ordinal()] = 5;
            } catch (NoSuchFieldError e5) {
            }
            try {
                iArr[ChessOutcome.FIFTY_MOVES.ordinal()] = 6;
            } catch (NoSuchFieldError e6) {
            }
            $EnumSwitchMapping$0 = iArr;
        }
    }

    /* JADX WARN: Multi-variable type inference failed */
    /* JADX WARN: Type inference failed for: r13v10 */
    /* JADX WARN: Type inference failed for: r13v11, types: [int] */
    /* JADX WARN: Type inference failed for: r13v12 */
    public static final void renderDomino(final MainActivity $this$renderDomino, LinearLayout content, final DominoMatch active) {
        int i;
        String str;
        boolean z;
        String str2;
        Intrinsics.checkNotNullParameter($this$renderDomino, "<this>");
        Intrinsics.checkNotNullParameter(content, "content");
        Intrinsics.checkNotNullParameter(active, "active");
        YadaUi ui$app = $this$renderDomino.getUi$app();
        String strPlayer$app = $this$renderDomino.player$app(active.getCurrent(), active.getWithFriend());
        Integer winner = active.getWinner();
        gameHeader($this$renderDomino, content, Game.DOMINO, active.getWithFriend() ? "لاعبان على الجهاز نفسه" : "مباراة ضد الكمبيوتر", active.getWithFriend(), "طابق إحدى جهتي القطعة مع طرف السلسلة. اسحب إذا تعذّر اللعب، ومرّر الدور عند نفاد القطع. يفوز من يفرغ يده أو يجمع أقل نقاط عند انسداد اللعب.");
        boolean z2 = false;
        ui$app.block(content, players($this$renderDomino, active.getCurrent(), active.getWithFriend(), "القطع " + $this$renderDomino.number$app(active.getHands().get(0).size()), "القطع " + $this$renderDomino.number$app(active.getHands().get(1).size())), 71, 15);
        FrameLayout frameLayoutCard$default = YadaUi.card$default(ui$app, 0, 21, -11190231, 1, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default, ui$app.artwork(R.drawable.domino_art), -1, -1, 0, 0, 0, 0, 0, 248, null);
        View viewSpace = ui$app.space();
        viewSpace.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getBackground(), 0, 0, new int[]{-1272899826, -267120628}, GradientDrawable.Orientation.TOP_BOTTOM, 4, null));
        Unit unit = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, viewSpace, -1, -1, 0, 0, 0, 0, 0, 248, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default, YadaUi.label$default(ui$app, "سلسلة الدومينو", 13, Palette.INSTANCE.getSecondary(), 600, 0, 16, null), -2, 28, 0, 0, 9, 13, 0, 152, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default, YadaUi.label$default(ui$app, "المخزون " + $this$renderDomino.number$app(active.getStockSize()), 12, Palette.INSTANCE.getGold(), 600, 0, 16, null), -2, 28, 51, 13, 9, 0, 0, 192, null);
        char c = 2;
        if (active.getChain().isEmpty()) {
            LinearLayout linearLayoutColumn = ui$app.column();
            FrameLayout frameLayoutFrame = ui$app.frame();
            YadaUi.place$default(ui$app, frameLayoutFrame, new DominoTileView($this$renderDomino, new Tile(4, 2), false), 58, 32, 17, 0, 0, 0, 0, 240, null);
            Unit unit2 = Unit.INSTANCE;
            YadaUi.block$default(ui$app, linearLayoutColumn, frameLayoutFrame, 37, 0, 4, null);
            YadaUi.block$default(ui$app, linearLayoutColumn, ui$app.label("ضع القطعة الأولى", 16, Palette.INSTANCE.getText(), TypedValues.TransitionType.TYPE_DURATION, 17), 0, 9, 2, null);
            Unit unit3 = Unit.INSTANCE;
            YadaUi.place$default(ui$app, frameLayoutCard$default, linearLayoutColumn, -1, -2, 17, 0, 0, 0, 0, 240, null);
            i = -1;
        } else {
            HorizontalScrollView horizontalScrollViewTileScroller = tileScroller($this$renderDomino);
            HorizontalScrollView horizontalScrollView = horizontalScrollViewTileScroller;
            LinearLayout linearLayoutRow = ui$app.row();
            linearLayoutRow.setLayoutDirection(0);
            LinearLayout linearLayout = linearLayoutRow;
            YadaUi.inset$default(ui$app, linearLayoutRow, 10, 0, 2, null);
            int i2 = 0;
            for (Object obj : active.getChain()) {
                int i3 = i2 + 1;
                if (i2 < 0) {
                    CollectionsKt.throwIndexOverflow();
                }
                Tile tile = (Tile) obj;
                int i4 = i2;
                DominoTileView dominoTileView = new DominoTileView($this$renderDomino, tile, z2);
                dominoTileView.setContentDescription(tileDescription($this$renderDomino, tile));
                Unit unit4 = Unit.INSTANCE;
                DominoTileView dominoTileView2 = dominoTileView;
                LinearLayout linearLayout2 = linearLayout;
                YadaUi.cell$default(ui$app, linearLayout2, dominoTileView2, 51, 29, i4 == 0 ? z2 : c, 0.0f, 16, null);
                linearLayout = linearLayout2;
                horizontalScrollView = horizontalScrollView;
                i2 = i3;
                c = c;
                z2 = false;
            }
            final HorizontalScrollView horizontalScrollView2 = horizontalScrollView;
            horizontalScrollView2.addView(linearLayoutRow, new FrameLayout.LayoutParams(-2, -1, 17));
            HorizontalScrollView horizontalScrollView3 = horizontalScrollView2;
            if (horizontalScrollView3.isLaidOut() && !horizontalScrollView3.isLayoutRequested()) {
                horizontalScrollView2.fullScroll(active.getLastEnd() == End.RIGHT ? 66 : 17);
            } else {
                horizontalScrollView3.addOnLayoutChangeListener(new View.OnLayoutChangeListener() { // from class: com.example.yada.GameScreensKt$renderDomino$lambda$18$lambda$8$lambda$7$$inlined$doOnLayout$1
                    @Override // android.view.View.OnLayoutChangeListener
                    public void onLayoutChange(View view, int left, int top, int right, int bottom, int oldLeft, int oldTop, int oldRight, int oldBottom) {
                        Intrinsics.checkNotNullParameter(view, "view");
                        view.removeOnLayoutChangeListener(this);
                        horizontalScrollView2.fullScroll(active.getLastEnd() == End.RIGHT ? 66 : 17);
                    }
                });
            }
            i = -1;
            YadaUi.place$default(ui$app, frameLayoutCard$default, horizontalScrollViewTileScroller, -1, 52, 17, 0, 0, 0, 0, 240, null);
        }
        ui$app.block(content, frameLayoutCard$default, RangesKt.coerceIn($this$renderDomino.getResources().getConfiguration().screenHeightDp / 3, 190, MaterialCardViewHelper.DEFAULT_FADE_ANIM_DURATION), 12);
        if (winner != null) {
            if (winner.intValue() == i) {
                str2 = "تعادل اللاعبان";
            } else if (winner.intValue() != 0) {
                str2 = "فاز " + $this$renderDomino.player$app(1, active.getWithFriend());
            } else if (active.getWithFriend()) {
                str2 = "فاز " + $this$renderDomino.player$app(0, true);
            } else {
                str2 = "لقد فزت!";
            }
            gameResult($this$renderDomino, content, Game.DOMINO, str2, active.getWithFriend());
            return;
        }
        if (active.getConcealed()) {
            str = "سلّم الجهاز إلى " + strPlayer$app;
        } else if (active.isComputerTurn()) {
            str = "الكمبيوتر يختار قطعته…";
        } else {
            str = active.getWithFriend() ? "دور " + strPlayer$app : "دورك — اختر قطعة";
        }
        gameStatus($this$renderDomino, content, str, active.getConcealed() ? Glyph.LOCK : Glyph.PLAY);
        if (active.getConcealed()) {
            YadaUi.block$default(ui$app, content, YadaUi.label$default(ui$app, "تبقى القطع مخفية حتى يبدأ اللاعب التالي دوره.", 14, Palette.INSTANCE.getMuted(), 0, 0, 24, null), 0, 10, 2, null);
            ui$app.block(content, YadaUi.button$default(ui$app, "إظهار قطعي", Glyph.LOCK, false, new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda0
                @Override // kotlin.jvm.functions.Function0
                public final Object invoke() {
                    return GameScreensKt.renderDomino$lambda$18$lambda$9(active, $this$renderDomino);
                }
            }, 4, null), 49, 13);
            return;
        }
        final MainActivity mainActivity = $this$renderDomino;
        if (!active.isComputerTurn()) {
            Iterable hand = active.getHand();
            if ((hand instanceof Collection) && ((Collection) hand).isEmpty()) {
                z = false;
            } else {
                Iterator it = hand.iterator();
                while (true) {
                    if (it.hasNext()) {
                        if (!active.endsFor((Tile) it.next()).isEmpty()) {
                            z = true;
                            break;
                        }
                    } else {
                        z = false;
                        break;
                    }
                }
            }
            boolean z3 = z;
            HorizontalScrollView horizontalScrollViewTileScroller2 = tileScroller(mainActivity);
            HorizontalScrollView horizontalScrollView4 = horizontalScrollViewTileScroller2;
            LinearLayout linearLayoutRow2 = ui$app.row();
            int i5 = 0;
            int i6 = 0;
            for (Object obj2 : active.getHand()) {
                int i7 = i6 + 1;
                if (i6 < 0) {
                    CollectionsKt.throwIndexOverflow();
                }
                final Tile tile2 = (Tile) obj2;
                int i8 = i6;
                final List<End> listEndsFor = active.endsFor(tile2);
                boolean z4 = !listEndsFor.isEmpty();
                DominoTileView dominoTileView3 = new DominoTileView(mainActivity, tile2, true);
                dominoTileView3.setAlpha(z4 ? 1.0f : 0.48f);
                dominoTileView3.setContentDescription(tileDescription(mainActivity, tile2));
                if (z4) {
                    ui$app.action(dominoTileView3, dominoTileView3.getContentDescription().toString(), new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda1
                        @Override // kotlin.jvm.functions.Function0
                        public final Object invoke() {
                            return GameScreensKt.renderDomino$lambda$18$lambda$16$lambda$15$lambda$14$lambda$13$lambda$12(listEndsFor, active, tile2, mainActivity);
                        }
                    });
                }
                HorizontalScrollView horizontalScrollView5 = horizontalScrollView4;
                YadaUi.cell$default(ui$app, linearLayoutRow2, dominoTileView3, 41, 78, i8 == 0 ? i5 : 7, 0.0f, 16, null);
                mainActivity = $this$renderDomino;
                horizontalScrollView4 = horizontalScrollView5;
                i6 = i7;
                i5 = i5;
            }
            final MainActivity mainActivity2 = mainActivity;
            horizontalScrollView4.addView(linearLayoutRow2, new FrameLayout.LayoutParams(-2, i, 5));
            ui$app.block(content, horizontalScrollViewTileScroller2, 83, 12);
            if (!z3) {
                ui$app.block(content, YadaUi.button$default(ui$app, active.getStockSize() > 0 ? "اسحب قطعة" : "مرّر الدور", Glyph.ARROW, false, new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda2
                    @Override // kotlin.jvm.functions.Function0
                    public final Object invoke() {
                        return GameScreensKt.renderDomino$lambda$18$lambda$17(active, mainActivity2);
                    }
                }, 4, null), 49, 13);
            }
        }
    }

    static final Unit renderDomino$lambda$18$lambda$9(DominoMatch $active, MainActivity $this_renderDomino) {
        $active.revealHand();
        $this_renderDomino.refreshGame$app();
        return Unit.INSTANCE;
    }

    static final Unit renderDomino$lambda$18$lambda$16$lambda$15$lambda$14$lambda$13$lambda$12(List $ends, final DominoMatch $active, final Tile $tile, final MainActivity $this_renderDomino) {
        if ($ends.size() == 1) {
            $active.play($tile, (End) CollectionsKt.first($ends));
            $this_renderDomino.refreshGame$app();
        } else {
            $this_renderDomino.dialogBuilder$app().setTitle("اختر طرف السلسلة").setItems(new String[]{"الطرف الأيمن", "الطرف الأيسر"}, new DialogInterface.OnClickListener() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda3
                @Override // android.content.DialogInterface.OnClickListener
                public final void onClick(DialogInterface dialogInterface, int i) {
                    GameScreensKt.renderDomino$lambda$18$lambda$16$lambda$15$lambda$14$lambda$13$lambda$12$lambda$11($active, $tile, $this_renderDomino, dialogInterface, i);
                }
            }).show();
        }
        return Unit.INSTANCE;
    }

    static final void renderDomino$lambda$18$lambda$16$lambda$15$lambda$14$lambda$13$lambda$12$lambda$11(DominoMatch $active, Tile $tile, MainActivity $this_renderDomino, DialogInterface dialogInterface, int choice) {
        $active.play($tile, choice == 0 ? End.RIGHT : End.LEFT);
        $this_renderDomino.refreshGame$app();
    }

    static final Unit renderDomino$lambda$18$lambda$17(DominoMatch $active, MainActivity $this_renderDomino) {
        if ($active.getStockSize() > 0) {
            $active.draw();
        } else {
            $active.pass();
        }
        $this_renderDomino.refreshGame$app();
        return Unit.INSTANCE;
    }

    public static final void renderLudo(final MainActivity $this$renderLudo, LinearLayout content, final LudoMatch active) {
        FrameLayout frameLayout;
        String str;
        Intrinsics.checkNotNullParameter($this$renderLudo, "<this>");
        Intrinsics.checkNotNullParameter(content, "content");
        Intrinsics.checkNotNullParameter(active, "active");
        YadaUi ui$app = $this$renderLudo.getUi$app();
        Integer winner = active.getWinner();
        gameHeader($this$renderLudo, content, Game.LUDO, active.getWithFriend() ? "لاعبان على الجهاز نفسه" : "مباراة ضد الكمبيوتر", active.getWithFriend(), "ارمِ النرد. تخرج القطعة من القاعدة عند رمي ٦، وتحصل على رمية أخرى. أعد قطع الخصم إلى القاعدة بالوقوف على خانتها، باستثناء الخانات الآمنة. أوصل قطعك الأربع برمية تطابق المسافة المتبقية.");
        int current = active.getCurrent();
        boolean withFriend = active.getWithFriend();
        int[] iArr = active.getTokens().get(0);
        int i = 0;
        int length = iArr.length;
        int i2 = 0;
        while (true) {
            if (i2 >= length) {
                break;
            }
            if (iArr[i2] == 56) {
                i++;
            }
            i2++;
        }
        String str2 = "وصلت " + $this$renderLudo.number$app(i) + " / ٤";
        int i3 = 0;
        for (int i4 : active.getTokens().get(1)) {
            if ((i4 == 56 ? 1 : 0) != 0) {
                i3++;
            }
        }
        ui$app.block(content, players($this$renderLudo, current, withFriend, str2, "وصلت " + $this$renderLudo.number$app(i3) + " / ٤"), 70, 15);
        LudoField ludoField = new LudoField($this$renderLudo, active);
        if (!active.isComputerTurn() && winner == null) {
            Iterator it = active.positionsToMove().iterator();
            while (it.hasNext()) {
                final int iIntValue = ((Number) it.next()).intValue();
                ludoField.addTokenAction(iIntValue, new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda4
                    @Override // kotlin.jvm.functions.Function0
                    public final Object invoke() {
                        return GameScreensKt.renderLudo$lambda$26$lambda$22$lambda$21(active, iIntValue, $this$renderLudo);
                    }
                });
            }
        }
        YadaUi.block$default(ui$app, content, ludoField, 0, 14, 2, null);
        if (winner != null) {
            gameResult($this$renderLudo, content, Game.LUDO, (winner.intValue() != 0 || active.getWithFriend()) ? "فاز " + $this$renderLudo.player$app(winner.intValue(), active.getWithFriend()) : "لقد فزت!", active.getWithFriend());
            return;
        }
        gameStatus($this$renderLudo, content, active.isComputerTurn() ? "دور الكمبيوتر" : active.getWithFriend() ? "دور " + $this$renderLudo.player$app(active.getCurrent(), true) : "دورك", Glyph.PLAY);
        LinearLayout linearLayoutRow = ui$app.row();
        FrameLayout frameLayoutFrame = ui$app.frame();
        frameLayoutFrame.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getRaised(), 13, Palette.INSTANCE.getGoldOutline(), null, null, 24, null));
        if (active.getDie() == 0) {
            frameLayout = frameLayoutFrame;
            YadaUi.place$default(ui$app, frameLayout, ui$app.label("–", 23, Palette.INSTANCE.getLightGold(), TypedValues.TransitionType.TYPE_DURATION, 17), -1, -1, 0, 0, 0, 0, 0, 248, null);
        } else {
            frameLayout = frameLayoutFrame;
            YadaUi.place$default(ui$app, frameLayout, new DieView($this$renderLudo, active.getDie()), -1, -1, 0, 0, 0, 0, 0, 248, null);
        }
        frameLayout.setContentDescription(active.getDie() == 0 ? "النرد" : "النرد " + $this$renderLudo.number$app(active.getDie()));
        Unit unit = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, frameLayoutFrame, 46, 46, 0, 0.0f, 24, null);
        if (active.getMustMove()) {
            str = "اختر قطعة مميزة لتحريكها";
        } else if (active.getBlocked()) {
            str = "الرمية السابقة بلا نقلة متاحة";
        } else {
            str = active.isComputerTurn() ? "الكمبيوتر يستعد للرمي" : "تحتاج إلى ٦ لإخراج قطعة";
        }
        ui$app.cell(linearLayoutRow, YadaUi.label$default(ui$app, str, 14, Palette.INSTANCE.getSecondary(), 600, 0, 16, null), 0, -1, 10, 1.0f);
        Unit unit2 = Unit.INSTANCE;
        ui$app.block(content, linearLayoutRow, 48, 11);
        if (active.isComputerTurn() || active.getMustMove()) {
            return;
        }
        ui$app.block(content, YadaUi.button$default(ui$app, "ارمِ النرد", Glyph.REFRESH, false, new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda5
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return GameScreensKt.renderLudo$lambda$26$lambda$25(active, $this$renderLudo);
            }
        }, 4, null), 48, 10);
    }

    static final Unit renderLudo$lambda$26$lambda$22$lambda$21(LudoMatch $active, int $index, MainActivity $this_renderLudo) {
        $active.move($index);
        $this_renderLudo.refreshGame$app();
        return Unit.INSTANCE;
    }

    static final Unit renderLudo$lambda$26$lambda$25(LudoMatch $active, MainActivity $this_renderLudo) {
        LudoMatch.roll$default($active, null, 1, null);
        $this_renderLudo.refreshGame$app();
        return Unit.INSTANCE;
    }

    public static final void renderChess(final MainActivity $this$renderChess, LinearLayout content, final ChessMatch active) {
        List<ChessMove> listEmptyList;
        String str;
        String str2;
        Intrinsics.checkNotNullParameter($this$renderChess, "<this>");
        Intrinsics.checkNotNullParameter(content, "content");
        Intrinsics.checkNotNullParameter(active, "active");
        YadaUi ui$app = $this$renderChess.getUi$app();
        gameHeader($this$renderChess, content, Game.CHESS, active.getWithFriend() ? "لاعبان على الجهاز نفسه" : "مباراة ضد الكمبيوتر", active.getWithFriend(), "اختر قطعة من لونك، ثم اختر إحدى الخانات المميّزة. يبدأ الأبيض. تنتهي المباراة بكش مات أو بالتعادل. يتاح التبييت والترقية والأخذ بالتجاوز عند استيفاء شروطها.");
        ui$app.block(content, players($this$renderChess, active.getTurn() > 0 ? 0 : 1, active.getWithFriend(), "القطع الفاتحة", "القطع الداكنة"), 69, 15);
        final Integer selectedSquare = $this$renderChess.getSelectedSquare();
        if (selectedSquare == null || (listEmptyList = active.legalMoves(selectedSquare.intValue())) == null) {
            listEmptyList = CollectionsKt.emptyList();
        }
        final List<ChessMove> list = listEmptyList;
        ChessOutcome outcome = active.getOutcome();
        YadaUi.block$default(ui$app, content, new ChessField($this$renderChess, active, selectedSquare, list, $this$renderChess.getUi$app(), new Function1() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda7
            @Override // kotlin.jvm.functions.Function1
            public final Object invoke(Object obj) {
                return GameScreensKt.renderChess$lambda$32$lambda$31(active, list, $this$renderChess, selectedSquare, ((Integer) obj).intValue());
            }
        }), 0, 14, 2, null);
        if (outcome != null) {
            switch (WhenMappings.$EnumSwitchMapping$0[outcome.ordinal()]) {
                case 1:
                    str2 = !active.getWithFriend() ? "كش مات — لقد فزت!" : "كش مات — فاز اللاعب الأول";
                    break;
                case 2:
                    str2 = !active.getWithFriend() ? "كش مات — فاز الكمبيوتر" : "كش مات — فاز اللاعب الثاني";
                    break;
                case 3:
                    str2 = "تعادل بسبب الردب";
                    break;
                case 4:
                    str2 = "تعادل لعدم كفاية القطع";
                    break;
                case 5:
                    str2 = "تعادل بتكرار الوضعية";
                    break;
                case 6:
                    str2 = "تعادل بقاعدة الخمسين نقلة";
                    break;
                default:
                    throw new NoWhenBranchMatchedException();
            }
            gameResult($this$renderChess, content, Game.CHESS, str2, active.getWithFriend());
            return;
        }
        if (ChessMatch.inCheck$default(active, 0, 1, null)) {
            str = "كش — " + (active.getTurn() > 0 ? "الملك الفاتح مهدّد" : "الملك الداكن مهدّد");
        } else if (active.isComputerTurn()) {
            str = "الكمبيوتر يفكّر…";
        } else if (selectedSquare != null && list.isEmpty()) {
            str = "لا تتاح لهذه القطعة نقلة";
        } else if (selectedSquare != null) {
            str = "اختر خانة من الخانات المميزة";
        } else {
            str = active.getTurn() == 1 ? "دور القطع الفاتحة" : "دور القطع الداكنة";
        }
        gameStatus($this$renderChess, content, str, ChessMatch.inCheck$default(active, 0, 1, null) ? Glyph.INFO : Glyph.PLAY);
    }

    static final Unit renderChess$lambda$32$lambda$31(final ChessMatch $active, List $choices, final MainActivity $this_renderChess, Integer $selected, int square) {
        if ($active.isComputerTurn() || $active.getOutcome() != null) {
            return Unit.INSTANCE;
        }
        Collection arrayList = new ArrayList();
        Iterator it = $choices.iterator();
        while (true) {
            if (!it.hasNext()) {
                break;
            }
            Object next = it.next();
            if (((ChessMove) next).getTo() == square) {
                arrayList.add(next);
            }
        }
        final List moves = (List) arrayList;
        if (moves.size() > 1) {
            List list = moves;
            Collection arrayList2 = new ArrayList(CollectionsKt.collectionSizeOrDefault(list, 10));
            Iterator it2 = list.iterator();
            while (it2.hasNext()) {
                arrayList2.add(ChessMatch.INSTANCE.pieceName(((ChessMove) it2.next()).getPromotion()));
            }
            String[] promotions = (String[]) ((List) arrayList2).toArray(new String[0]);
            $this_renderChess.dialogBuilder$app().setTitle("ترقية البيدق").setItems(promotions, new DialogInterface.OnClickListener() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda6
                @Override // android.content.DialogInterface.OnClickListener
                public final void onClick(DialogInterface dialogInterface, int i) {
                    GameScreensKt.renderChess$lambda$32$lambda$31$lambda$30($active, moves, $this_renderChess, dialogInterface, i);
                }
            }).show();
        } else {
            if (moves.size() == 1) {
                $active.play((ChessMove) CollectionsKt.first(moves));
                $this_renderChess.setSelectedSquare$app(null);
                $this_renderChess.refreshGame$app();
            } else if ($active.getBoard()[square] * $active.getTurn() > 0) {
                $this_renderChess.setSelectedSquare$app(($selected == null || $selected.intValue() != square) ? Integer.valueOf(square) : null);
                $this_renderChess.refreshGame$app();
            }
        }
        return Unit.INSTANCE;
    }

    static final void renderChess$lambda$32$lambda$31$lambda$30(ChessMatch $active, List $moves, MainActivity $this_renderChess, DialogInterface dialogInterface, int choice) {
        $active.play((ChessMove) $moves.get(choice));
        $this_renderChess.setSelectedSquare$app(null);
        $this_renderChess.refreshGame$app();
    }

    private static final LinearLayout players(MainActivity $this$players, int current, boolean withFriend, String first, String second) {
        YadaUi ui$app = $this$players.getUi$app();
        int i = 0;
        LinearLayout linearLayoutRow = ui$app.row();
        LinearLayout linearLayout = linearLayoutRow;
        boolean z = true;
        int i2 = 0;
        for (Object obj : CollectionsKt.listOf((Object[]) new String[]{first, second})) {
            int i3 = i2 + 1;
            if (i2 < 0) {
                CollectionsKt.throwIndexOverflow();
            }
            String str = (String) obj;
            int i4 = i2;
            boolean z2 = current == i4 ? z : false;
            Palette palette = Palette.INSTANCE;
            int lightGold = i4 == 0 ? palette.getLightGold() : palette.getGreen();
            int surface = z2 ? -14542575 : Palette.INSTANCE.getSurface();
            Palette palette2 = Palette.INSTANCE;
            FrameLayout frameLayoutCard = ui$app.card(surface, 16, z2 ? palette2.getGoldOutline() : palette2.getOutline());
            LinearLayout linearLayoutRow2 = ui$app.row();
            YadaUi.inset$default(ui$app, linearLayoutRow2, 10, 0, 2, null);
            FrameLayout frameLayoutFrame = ui$app.frame();
            frameLayoutFrame.setBackground(YadaUi.box$default(ui$app, i4 == 0 ? -13031400 : -15062238, 13, 0, null, null, 28, null));
            int i5 = i;
            LinearLayout linearLayout2 = linearLayoutRow;
            YadaUi.place$default(ui$app, frameLayoutFrame, ui$app.icon((i4 != 1 || withFriend) ? Glyph.USER : Glyph.GAMES, lightGold, 18), -1, -1, 0, 0, 0, 0, 0, 248, null);
            Unit unit = Unit.INSTANCE;
            YadaUi.cell$default(ui$app, linearLayoutRow2, frameLayoutFrame, 36, 36, 0, 0.0f, 24, null);
            LinearLayout linearLayoutColumn = ui$app.column();
            TextView textViewLabel$default = YadaUi.label$default(ui$app, $this$players.player$app(i4, withFriend), 14, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null);
            textViewLabel$default.setMaxLines(1);
            textViewLabel$default.setEllipsize(TextUtils.TruncateAt.END);
            Unit unit2 = Unit.INSTANCE;
            YadaUi.block$default(ui$app, linearLayoutColumn, textViewLabel$default, 0, 0, 6, null);
            YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, str, 12, lightGold, 0, 0, 24, null), 0, 3, 2, null);
            Unit unit3 = Unit.INSTANCE;
            YadaUi.cell$default(ui$app, linearLayoutRow2, linearLayoutColumn, 0, 0, 8, 1.0f, 4, null);
            Unit unit4 = Unit.INSTANCE;
            YadaUi.place$default(ui$app, frameLayoutCard, linearLayoutRow2, -1, -1, 0, 0, 0, 0, 0, 248, null);
            Unit unit5 = Unit.INSTANCE;
            LinearLayout linearLayout3 = linearLayout;
            ui$app.cell(linearLayout3, frameLayoutCard, 0, -1, i4 == 0 ? 0 : 8, 1.0f);
            linearLayout = linearLayout3;
            z = true;
            i2 = i3;
            i = i5;
            linearLayoutRow = linearLayout2;
        }
        return linearLayoutRow;
    }

    private static final void gameHeader(final MainActivity $this$gameHeader, LinearLayout content, final Game game, String subtitle, final boolean withFriend, final String rules) {
        YadaUi ui$app = $this$gameHeader.getUi$app();
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.iconButton(Glyph.RIGHT, "خروج من الجولة", new GameScreensKt$gameHeader$1$1$1($this$gameHeader)), 43, 43, 0, 0.0f, 24, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, game.getTitle(), 27, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, subtitle, 12, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 2, 2, null);
        Unit unit = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutColumn, 0, 0, 9, 1.0f, 4, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.iconButton(Glyph.INFO, "طريقة اللعب", new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda10
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return GameScreensKt.gameHeader$lambda$46$lambda$45$lambda$42($this$gameHeader, rules);
            }
        }), 43, 43, 4, 0.0f, 16, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.iconButton(Glyph.REFRESH, "إعادة الجولة", new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda11
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return GameScreensKt.gameHeader$lambda$46$lambda$45$lambda$44($this$gameHeader, game, withFriend);
            }
        }), 43, 43, 5, 0.0f, 16, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.block$default(ui$app, content, linearLayoutRow, 58, 0, 4, null);
    }

    static final Unit gameHeader$lambda$46$lambda$45$lambda$42(MainActivity $this_gameHeader, String $rules) {
        MainActivity.panel$app$default($this_gameHeader, "طريقة اللعب", $rules, null, null, 12, null);
        return Unit.INSTANCE;
    }

    static final Unit gameHeader$lambda$46$lambda$45$lambda$44(final MainActivity $this_gameHeader, final Game $game, final boolean $withFriend) {
        $this_gameHeader.panel$app("بدء جولة جديدة؟", "ستبدأ اللعبة من جديد.", "ابدأ", new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda8
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return GameScreensKt.gameHeader$lambda$46$lambda$45$lambda$44$lambda$43($this_gameHeader, $game, $withFriend);
            }
        });
        return Unit.INSTANCE;
    }

    static final Unit gameHeader$lambda$46$lambda$45$lambda$44$lambda$43(MainActivity $this_gameHeader, Game $game, boolean $withFriend) {
        $this_gameHeader.startGame$app($game, $withFriend);
        return Unit.INSTANCE;
    }

    private static final void gameStatus(MainActivity $this$gameStatus, LinearLayout content, String title, Glyph symbol) {
        YadaUi ui$app = $this$gameStatus.getUi$app();
        FrameLayout frameLayoutCard = ui$app.card(-14542317, 13, -11520222);
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.inset$default(ui$app, linearLayoutRow, 11, 0, 2, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.icon(symbol, Palette.INSTANCE.getLightGold(), 17), 19, -1, 0, 0.0f, 24, null);
        ui$app.cell(linearLayoutRow, YadaUi.label$default(ui$app, title, 15, Palette.INSTANCE.getLightGold(), 600, 0, 16, null), 0, -1, 8, 1.0f);
        Unit unit = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard, linearLayoutRow, -1, -1, 0, 0, 0, 0, 0, 248, null);
        frameLayoutCard.setAccessibilityLiveRegion(1);
        Unit unit2 = Unit.INSTANCE;
        ui$app.block(content, frameLayoutCard, 44, 13);
    }

    private static final void gameResult(final MainActivity $this$gameResult, LinearLayout content, final Game game, String result, final boolean withFriend) {
        YadaUi ui$app = $this$gameResult.getUi$app();
        $this$gameResult.recordResult$app(game);
        gameStatus($this$gameResult, content, result, Glyph.TROPHY);
        ui$app.block(content, YadaUi.button$default(ui$app, "جولة جديدة", Glyph.REFRESH, false, new Function0() { // from class: com.example.yada.GameScreensKt$$ExternalSyntheticLambda9
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return GameScreensKt.gameResult$lambda$51$lambda$50($this$gameResult, game, withFriend);
            }
        }, 4, null), 49, 12);
    }

    static final Unit gameResult$lambda$51$lambda$50(MainActivity $this_gameResult, Game $game, boolean $withFriend) {
        $this_gameResult.startGame$app($game, $withFriend);
        return Unit.INSTANCE;
    }

    private static final String tileDescription(MainActivity $this$tileDescription, Tile tile) {
        return "قطعة " + $this$tileDescription.number$app(tile.getLeft()) + " و " + $this$tileDescription.number$app(tile.getRight());
    }

    private static final HorizontalScrollView tileScroller(MainActivity $this$tileScroller) {
        HorizontalScrollView horizontalScrollView = new HorizontalScrollView($this$tileScroller);
        horizontalScrollView.setHorizontalScrollBarEnabled(false);
        horizontalScrollView.setLayoutDirection(1);
        return horizontalScrollView;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public static final void drawPips(Canvas canvas, Paint paint, RectF area, int value, float radius) {
        for (int position : pipPositions[value]) {
            float x = area.left + ((((position % 3) + 1) * area.width()) / 4.0f);
            float y = area.top + ((((position / 3) + 1) * area.height()) / 4.0f);
            canvas.drawCircle(x, y, radius, paint);
        }
    }
}
