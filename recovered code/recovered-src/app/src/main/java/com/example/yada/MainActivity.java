package com.example.yada;

import android.app.AlertDialog;
import android.content.Context;
import android.content.DialogInterface;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputFilter;
import android.view.View;
import android.view.Window;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.constraintlayout.core.motion.utils.TypedValues;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.app.NotificationCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.OnApplyWindowInsetsListener;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import java.io.Serializable;
import java.text.NumberFormat;
import java.util.Iterator;
import java.util.Locale;
import kotlin.Lazy;
import kotlin.LazyKt;
import kotlin.Metadata;
import kotlin.NoWhenBranchMatchedException;
import kotlin.Unit;
import kotlin.collections.CollectionsKt;
import kotlin.jvm.functions.Function0;
import kotlin.jvm.internal.DefaultConstructorMarker;
import kotlin.jvm.internal.Intrinsics;
import kotlin.text.StringsKt;

/* JADX INFO: compiled from: MainActivity.kt */
/* JADX INFO: loaded from: classes5.dex */
@Metadata(d1 = {"\u0000\u0086\u0001\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0006\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0004\n\u0002\u0010\u000b\n\u0000\n\u0002\u0010\b\n\u0002\b\u0007\n\u0002\u0010\u000e\n\u0002\b\u0003\n\u0002\u0010\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u001b\n\u0002\u0018\u0002\n\u0002\b\u0005\n\u0002\u0018\u0002\n\u0002\b\u0015\n\u0002\u0018\u0002\n\u0002\b\u0003\u0018\u0000 n2\u00020\u0001:\u0001nB\u0007¢\u0006\u0004\b\u0002\u0010\u0003J\u0010\u0010.\u001a\u00020/2\u0006\u00100\u001a\u000201H\u0014J\u0012\u00102\u001a\u00020/2\b\u00103\u001a\u0004\u0018\u000104H\u0014J\u0010\u00105\u001a\u00020/2\u0006\u00106\u001a\u000204H\u0014J\b\u00107\u001a\u00020/H\u0014J\b\u00108\u001a\u00020/H\u0014J\u0015\u00109\u001a\u00020+2\u0006\u0010\u0004\u001a\u00020#H\u0000¢\u0006\u0002\b:J\u001d\u0010;\u001a\u00020+2\u0006\u0010<\u001a\u00020#2\u0006\u0010=\u001a\u00020!H\u0000¢\u0006\u0002\b>J\u0010\u0010?\u001a\u00020/2\u0006\u0010@\u001a\u00020\u0017H\u0002J\u001f\u0010A\u001a\u00020/2\u0006\u0010@\u001a\u00020\u00182\b\b\u0002\u0010=\u001a\u00020!H\u0000¢\u0006\u0002\bBJ\r\u0010C\u001a\u00020/H\u0000¢\u0006\u0002\bDJ\b\u0010E\u001a\u00020/H\u0002J\u0015\u0010F\u001a\u00020/2\u0006\u0010@\u001a\u00020\u0018H\u0000¢\u0006\u0002\bGJ\u0010\u0010H\u001a\u00020#2\u0006\u0010@\u001a\u00020\u0018H\u0002J\r\u0010I\u001a\u00020/H\u0000¢\u0006\u0002\bJJ\b\u0010K\u001a\u00020/H\u0002J\b\u0010L\u001a\u00020/H\u0002J\b\u0010M\u001a\u00020\nH\u0002J\u0010\u0010N\u001a\u00020/2\u0006\u0010O\u001a\u00020PH\u0002J\b\u0010Q\u001a\u00020\nH\u0002J,\u0010R\u001a\u00020P2\u0006\u0010S\u001a\u00020+2\n\b\u0002\u0010T\u001a\u0004\u0018\u00010+2\u000e\b\u0002\u0010U\u001a\b\u0012\u0004\u0012\u00020/0VH\u0002J\u0010\u0010W\u001a\u00020\n2\u0006\u0010\u0019\u001a\u00020\u0018H\u0002J.\u0010X\u001a\u00020\n2\u0006\u0010Y\u001a\u00020+2\u0006\u0010Z\u001a\u00020+2\u0006\u0010[\u001a\u00020+2\f\u0010\\\u001a\b\u0012\u0004\u0012\u00020/0VH\u0002J\u0010\u0010]\u001a\u00020/2\u0006\u0010O\u001a\u00020PH\u0002J\u0010\u0010^\u001a\u00020/2\u0006\u0010O\u001a\u00020PH\u0002J\u0018\u0010_\u001a\u00020\n2\u0006\u0010`\u001a\u00020\u00182\u0006\u0010=\u001a\u00020!H\u0002J\b\u0010a\u001a\u00020\nH\u0002J\u0010\u0010b\u001a\u00020/2\u0006\u0010O\u001a\u00020PH\u0002J\u001d\u0010c\u001a\u00020P2\u0006\u0010Y\u001a\u00020+2\u0006\u0010d\u001a\u00020+H\u0000¢\u0006\u0002\beJ\b\u0010f\u001a\u00020/H\u0002J\b\u0010g\u001a\u00020/H\u0002J9\u0010h\u001a\u00020/2\u0006\u0010Y\u001a\u00020+2\u0006\u0010Z\u001a\u00020+2\b\b\u0002\u0010i\u001a\u00020+2\u0010\b\u0002\u0010U\u001a\n\u0012\u0004\u0012\u00020/\u0018\u00010VH\u0000¢\u0006\u0002\bjJ\r\u0010k\u001a\u00020lH\u0000¢\u0006\u0002\bmR\u001e\u0010\u0006\u001a\u00020\u00052\u0006\u0010\u0004\u001a\u00020\u0005@BX\u0080.¢\u0006\b\n\u0000\u001a\u0004\b\u0007\u0010\bR\u000e\u0010\t\u001a\u00020\nX\u0082.¢\u0006\u0002\n\u0000R\u000e\u0010\u000b\u001a\u00020\fX\u0082\u0004¢\u0006\u0002\n\u0000R#\u0010\r\u001a\n \u000f*\u0004\u0018\u00010\u000e0\u000e8BX\u0082\u0084\u0002¢\u0006\f\n\u0004\b\u0012\u0010\u0013\u001a\u0004\b\u0010\u0010\u0011R\u0016\u0010\u0014\u001a\n \u000f*\u0004\u0018\u00010\u00150\u0015X\u0082\u0004¢\u0006\u0002\n\u0000R\u000e\u0010\u0016\u001a\u00020\u0017X\u0082\u000e¢\u0006\u0002\n\u0000R\"\u0010\u0019\u001a\u0004\u0018\u00010\u00182\b\u0010\u0004\u001a\u0004\u0018\u00010\u0018@BX\u0080\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u001a\u0010\u001bR\"\u0010\u001d\u001a\u0004\u0018\u00010\u001c2\b\u0010\u0004\u001a\u0004\u0018\u00010\u001c@BX\u0080\u000e¢\u0006\b\n\u0000\u001a\u0004\b\u001e\u0010\u001fR\u000e\u0010 \u001a\u00020!X\u0082\u000e¢\u0006\u0002\n\u0000R\u001e\u0010\"\u001a\u0004\u0018\u00010#X\u0080\u000e¢\u0006\u0010\n\u0002\u0010(\u001a\u0004\b$\u0010%\"\u0004\b&\u0010'R\u000e\u0010)\u001a\u00020#X\u0082\u000e¢\u0006\u0002\n\u0000R\u0011\u0010*\u001a\u00020+8F¢\u0006\u0006\u001a\u0004\b,\u0010-¨\u0006o"}, d2 = {"Lcom/example/yada/MainActivity;", "Landroidx/activity/ComponentActivity;", "<init>", "()V", "value", "Lcom/example/yada/YadaUi;", "ui", "getUi$app", "()Lcom/example/yada/YadaUi;", "windowContent", "Landroid/widget/FrameLayout;", "handler", "Landroid/os/Handler;", "profile", "Landroid/content/SharedPreferences;", "kotlin.jvm.PlatformType", "getProfile", "()Landroid/content/SharedPreferences;", "profile$delegate", "Lkotlin/Lazy;", "numbers", "Ljava/text/NumberFormat;", "tab", "Lcom/example/yada/Tab;", "Lcom/example/yada/Game;", "game", "getGame$app", "()Lcom/example/yada/Game;", "Ljava/io/Serializable;", "match", "getMatch$app", "()Ljava/io/Serializable;", "resultRecorded", "", "selectedSquare", "", "getSelectedSquare$app", "()Ljava/lang/Integer;", "setSelectedSquare$app", "(Ljava/lang/Integer;)V", "Ljava/lang/Integer;", "gameScroll", "playerName", "", "getPlayerName", "()Ljava/lang/String;", "attachBaseContext", "", "newBase", "Landroid/content/Context;", "onCreate", "savedInstanceState", "Landroid/os/Bundle;", "onSaveInstanceState", "state", "onStart", "onStop", "number", "number$app", "player", "index", "withFriend", "player$app", "selectTab", TypedValues.AttributesType.S_TARGET, "startGame", "startGame$app", "leaveGame", "leaveGame$app", "closeGame", "recordResult", "recordResult$app", "gamesPlayed", "refreshGame", "refreshGame$app", "scheduleComputer", "render", "header", "home", "content", "Landroid/widget/LinearLayout;", "hero", "section", "name", "link", "action", "Lkotlin/Function0;", "gameCard", "tableCard", "title", "detail", "buttonLabel", "onClick", "games", "tables", "gameListCard", "item", NotificationCompat.CATEGORY_NAVIGATION, "profilePage", "pageTitle", "subtitle", "pageTitle$app", "editName", "showNotices", "panel", "confirm", "panel$app", "dialogBuilder", "Landroid/app/AlertDialog$Builder;", "dialogBuilder$app", "Companion", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class MainActivity extends ComponentActivity {
    private static final Companion Companion = new Companion(null);

    @Deprecated
    public static final int GAME_SCROLL_ID = 1497449537;
    private Game game;
    private int gameScroll;
    private Serializable match;
    private boolean resultRecorded;
    private Integer selectedSquare;
    private YadaUi ui;
    private FrameLayout windowContent;
    private final Handler handler = new Handler(Looper.getMainLooper());

    /* JADX INFO: renamed from: profile$delegate, reason: from kotlin metadata */
    private final Lazy profile = LazyKt.lazy(new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda13
        @Override // kotlin.jvm.functions.Function0
        public final Object invoke() {
            return this.f$0.getSharedPreferences("yada_profile", 0);
        }
    });
    private final NumberFormat numbers = NumberFormat.getIntegerInstance(Locale.forLanguageTag("ar"));
    private Tab tab = Tab.HOME;

    /* JADX INFO: compiled from: MainActivity.kt */
    @Metadata(k = 3, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    public static final /* synthetic */ class WhenMappings {
        public static final /* synthetic */ int[] $EnumSwitchMapping$0;
        public static final /* synthetic */ int[] $EnumSwitchMapping$1;

        static {
            int[] iArr = new int[Game.values().length];
            try {
                iArr[Game.DOMINO.ordinal()] = 1;
            } catch (NoSuchFieldError e) {
            }
            try {
                iArr[Game.LUDO.ordinal()] = 2;
            } catch (NoSuchFieldError e2) {
            }
            try {
                iArr[Game.CHESS.ordinal()] = 3;
            } catch (NoSuchFieldError e3) {
            }
            $EnumSwitchMapping$0 = iArr;
            int[] iArr2 = new int[Tab.values().length];
            try {
                iArr2[Tab.HOME.ordinal()] = 1;
            } catch (NoSuchFieldError e4) {
            }
            try {
                iArr2[Tab.GAMES.ordinal()] = 2;
            } catch (NoSuchFieldError e5) {
            }
            try {
                iArr2[Tab.TABLES.ordinal()] = 3;
            } catch (NoSuchFieldError e6) {
            }
            try {
                iArr2[Tab.PROFILE.ordinal()] = 4;
            } catch (NoSuchFieldError e7) {
            }
            $EnumSwitchMapping$1 = iArr2;
        }
    }

    public final YadaUi getUi$app() {
        YadaUi yadaUi = this.ui;
        if (yadaUi != null) {
            return yadaUi;
        }
        Intrinsics.throwUninitializedPropertyAccessException("ui");
        return null;
    }

    private final SharedPreferences getProfile() {
        return (SharedPreferences) this.profile.getValue();
    }

    /* JADX INFO: renamed from: getGame$app, reason: from getter */
    public final Game getGame() {
        return this.game;
    }

    /* JADX INFO: renamed from: getMatch$app, reason: from getter */
    public final Serializable getMatch() {
        return this.match;
    }

    /* JADX INFO: renamed from: getSelectedSquare$app, reason: from getter */
    public final Integer getSelectedSquare() {
        return this.selectedSquare;
    }

    public final void setSelectedSquare$app(Integer num) {
        this.selectedSquare = num;
    }

    public final String getPlayerName() {
        String string = getProfile().getString("player_name", "ضيف يادا");
        return string == null ? "ضيف يادا" : string;
    }

    @Override // android.app.Activity, android.view.ContextThemeWrapper, android.content.ContextWrapper
    protected void attachBaseContext(Context newBase) {
        Intrinsics.checkNotNullParameter(newBase, "newBase");
        Locale arabic = Locale.forLanguageTag("ar");
        Configuration configuration = new Configuration(newBase.getResources().getConfiguration());
        configuration.setLocale(arabic);
        super.attachBaseContext(newBase.createConfigurationContext(configuration));
    }

    /* JADX WARN: Code duplicated, block: B:30:0x008d  */
    @Override // androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onCreate(Bundle savedInstanceState) {
        Tab tabValueOf;
        Integer numValueOf;
        String string;
        String string2;
        super.onCreate(savedInstanceState);
        this.ui = new YadaUi(this);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat insetsController = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        insetsController.setAppearanceLightStatusBars(false);
        insetsController.setAppearanceLightNavigationBars(false);
        if (savedInstanceState == null || (string2 = savedInstanceState.getString("tab")) == null || (tabValueOf = Tab.valueOf(string2)) == null) {
            tabValueOf = Tab.HOME;
        }
        this.tab = tabValueOf;
        FrameLayout frameLayout = null;
        this.game = (savedInstanceState == null || (string = savedInstanceState.getString("game")) == null) ? null : Game.valueOf(string);
        this.match = savedInstanceState != null ? savedInstanceState.getSerializable("match") : null;
        this.resultRecorded = savedInstanceState != null ? savedInstanceState.getBoolean("recorded") : false;
        if (savedInstanceState != null) {
            numValueOf = Integer.valueOf(savedInstanceState.getInt("selected", -1));
            if (!(numValueOf.intValue() >= 0)) {
                numValueOf = null;
            }
        } else {
            numValueOf = null;
        }
        this.selectedSquare = numValueOf;
        FrameLayout frameLayoutFrame = getUi$app().frame();
        frameLayoutFrame.setBackgroundColor(Palette.INSTANCE.getBackground());
        this.windowContent = frameLayoutFrame;
        FrameLayout frameLayout2 = this.windowContent;
        if (frameLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
            frameLayout2 = null;
        }
        setContentView(frameLayout2);
        FrameLayout frameLayout3 = this.windowContent;
        if (frameLayout3 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
        } else {
            frameLayout = frameLayout3;
        }
        ViewCompat.setOnApplyWindowInsetsListener(frameLayout, new OnApplyWindowInsetsListener() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda6
            @Override // androidx.core.view.OnApplyWindowInsetsListener
            public final WindowInsetsCompat onApplyWindowInsets(View view, WindowInsetsCompat windowInsetsCompat) {
                return MainActivity.onCreate$lambda$6(view, windowInsetsCompat);
            }
        });
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback() { // from class: com.example.yada.MainActivity.onCreate.7
            {
                super(true);
            }

            @Override // androidx.activity.OnBackPressedCallback
            public void handleOnBackPressed() {
                Game game = MainActivity.this.getGame();
                MainActivity mainActivity = MainActivity.this;
                if (game == null) {
                    Tab tab = mainActivity.tab;
                    Tab tab2 = Tab.HOME;
                    MainActivity mainActivity2 = MainActivity.this;
                    if (tab != tab2) {
                        mainActivity2.selectTab(Tab.HOME);
                        return;
                    } else {
                        mainActivity2.finish();
                        return;
                    }
                }
                mainActivity.leaveGame$app();
            }
        });
        render();
    }

    static final WindowInsetsCompat onCreate$lambda$6(View view, WindowInsetsCompat insets) {
        Intrinsics.checkNotNullParameter(view, "view");
        Intrinsics.checkNotNullParameter(insets, "insets");
        Insets safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
        Intrinsics.checkNotNullExpressionValue(safe, "getInsets(...)");
        view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
        return insets;
    }

    @Override // androidx.activity.ComponentActivity, androidx.core.app.ComponentActivity, android.app.Activity
    protected void onSaveInstanceState(Bundle state) {
        Intrinsics.checkNotNullParameter(state, "state");
        state.putString("tab", this.tab.name());
        Game game = this.game;
        state.putString("game", game != null ? game.name() : null);
        state.putSerializable("match", this.match);
        state.putBoolean("recorded", this.resultRecorded);
        Integer num = this.selectedSquare;
        state.putInt("selected", num != null ? num.intValue() : -1);
        super.onSaveInstanceState(state);
    }

    @Override // android.app.Activity
    protected void onStart() {
        super.onStart();
        scheduleComputer();
    }

    @Override // android.app.Activity
    protected void onStop() {
        this.handler.removeCallbacksAndMessages(null);
        super.onStop();
    }

    public final String number$app(int value) {
        String str = this.numbers.format(value);
        Intrinsics.checkNotNullExpressionValue(str, "format(...)");
        return str;
    }

    public final String player$app(int index, boolean withFriend) {
        if (index == 0) {
            return (withFriend && Intrinsics.areEqual(getPlayerName(), "ضيف يادا")) ? "اللاعب الأول" : getPlayerName();
        }
        return withFriend ? "اللاعب الثاني" : "الكمبيوتر";
    }

    /* JADX INFO: Access modifiers changed from: private */
    public final void selectTab(Tab target) {
        if (this.tab == target) {
            return;
        }
        this.tab = target;
        render();
    }

    public static /* synthetic */ void startGame$app$default(MainActivity mainActivity, Game game, boolean z, int i, Object obj) {
        if ((i & 2) != 0) {
            z = false;
        }
        mainActivity.startGame$app(game, z);
    }

    public final void startGame$app(Game target, boolean withFriend) {
        DominoMatch dominoMatch;
        Intrinsics.checkNotNullParameter(target, "target");
        this.game = target;
        switch (WhenMappings.$EnumSwitchMapping$0[target.ordinal()]) {
            case 1:
                dominoMatch = new DominoMatch(withFriend);
                break;
            case 2:
                dominoMatch = new LudoMatch(withFriend);
                break;
            case 3:
                dominoMatch = new ChessMatch(withFriend);
                break;
            default:
                throw new NoWhenBranchMatchedException();
        }
        this.match = dominoMatch;
        this.selectedSquare = null;
        this.resultRecorded = false;
        this.gameScroll = 0;
        render();
    }

    public final void leaveGame$app() {
        Serializable active = this.match;
        boolean finished = false;
        if (active instanceof DominoMatch) {
            if (((DominoMatch) active).getWinner() != null) {
                finished = true;
            }
        } else if (active instanceof LudoMatch) {
            if (((LudoMatch) active).getWinner() != null) {
                finished = true;
            }
        } else if (!(active instanceof ChessMatch) || ((ChessMatch) active).getOutcome() != null) {
            finished = true;
        }
        if (finished) {
            closeGame();
        } else {
            panel$app("مغادرة الجولة؟", "ستنتهي الجولة الحالية عند المغادرة.", "مغادرة", new MainActivity$leaveGame$1(this));
        }
    }

    /* JADX INFO: Access modifiers changed from: private */
    public final void closeGame() {
        this.game = null;
        this.match = null;
        this.selectedSquare = null;
        this.gameScroll = 0;
        render();
    }

    public final void recordResult$app(Game target) {
        Intrinsics.checkNotNullParameter(target, "target");
        if (this.resultRecorded) {
            return;
        }
        getProfile().edit().putInt(target.name(), gamesPlayed(target) + 1).apply();
        this.resultRecorded = true;
    }

    private final int gamesPlayed(Game target) {
        return getProfile().getInt(target.name(), 0);
    }

    public final void refreshGame$app() {
        FrameLayout frameLayout = this.windowContent;
        if (frameLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
            frameLayout = null;
        }
        View viewFindViewById = frameLayout.findViewById(GAME_SCROLL_ID);
        ScrollView scrollView = viewFindViewById instanceof ScrollView ? (ScrollView) viewFindViewById : null;
        this.gameScroll = scrollView != null ? scrollView.getScrollY() : 0;
        render();
    }

    private final void scheduleComputer() {
        boolean computerTurn;
        this.handler.removeCallbacksAndMessages(null);
        final Serializable active = this.match;
        if (active instanceof DominoMatch) {
            computerTurn = ((DominoMatch) active).isComputerTurn();
        } else if (active instanceof LudoMatch) {
            computerTurn = ((LudoMatch) active).isComputerTurn();
        } else {
            computerTurn = active instanceof ChessMatch ? ((ChessMatch) active).isComputerTurn() : false;
        }
        if (computerTurn) {
            this.handler.postDelayed(new Runnable() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda0
                @Override // java.lang.Runnable
                public final void run() {
                    MainActivity.scheduleComputer$lambda$7(this.f$0, active);
                }
            }, 620L);
        }
    }

    static final void scheduleComputer$lambda$7(MainActivity this$0, Serializable $active) {
        if (this$0.match != $active) {
            return;
        }
        if ($active instanceof DominoMatch) {
            ((DominoMatch) $active).playComputer();
        } else if ($active instanceof LudoMatch) {
            ((LudoMatch) $active).playComputer();
        } else if ($active instanceof ChessMatch) {
            ((ChessMatch) $active).playComputer();
        }
        this$0.refreshGame$app();
    }

    private final void render() {
        LinearLayout linearLayout;
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayout = this.windowContent;
        if (frameLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
            frameLayout = null;
        }
        frameLayout.removeAllViews();
        LinearLayout linearLayoutColumn = ui$app.column();
        int i = getResources().getConfiguration().screenWidthDp <= 560 ? -1 : 560;
        FrameLayout frameLayout2 = this.windowContent;
        if (frameLayout2 == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
            frameLayout2 = null;
        }
        YadaUi.place$default(ui$app, frameLayout2, linearLayoutColumn, i, -1, 49, 0, 0, 0, 0, 240, null);
        Game game = this.game;
        if (game == null) {
            linearLayout = linearLayoutColumn;
            YadaUi.block$default(ui$app, linearLayout, header(), 72, 0, 4, null);
        } else {
            linearLayout = linearLayoutColumn;
        }
        final ScrollView scrollView = new ScrollView(this);
        scrollView.setFillViewport(false);
        scrollView.setVerticalScrollBarEnabled(false);
        if (game != null) {
            scrollView.setId(GAME_SCROLL_ID);
        }
        linearLayout.addView(scrollView, new LinearLayout.LayoutParams(-1, 0, 1.0f));
        LinearLayout linearLayoutColumn2 = ui$app.column();
        linearLayoutColumn2.setPadding(ui$app.dp(19), ui$app.dp(game == null ? 5 : 8), ui$app.dp(19), ui$app.dp(20));
        scrollView.addView(linearLayoutColumn2, new FrameLayout.LayoutParams(-1, -2));
        switch (game != null ? WhenMappings.$EnumSwitchMapping$0[game.ordinal()] : -1) {
            case -1:
                switch (WhenMappings.$EnumSwitchMapping$1[this.tab.ordinal()]) {
                    case 1:
                        home(linearLayoutColumn2);
                        break;
                    case 2:
                        games(linearLayoutColumn2);
                        break;
                    case 3:
                        tables(linearLayoutColumn2);
                        break;
                    case 4:
                        profilePage(linearLayoutColumn2);
                        break;
                    default:
                        throw new NoWhenBranchMatchedException();
                }
                YadaUi.block$default(ui$app, linearLayout, navigation(), 67, 0, 4, null);
                break;
            case 0:
            default:
                throw new NoWhenBranchMatchedException();
            case 1:
                Serializable serializable = this.match;
                Intrinsics.checkNotNull(serializable, "null cannot be cast to non-null type com.example.yada.DominoMatch");
                GameScreensKt.renderDomino(this, linearLayoutColumn2, (DominoMatch) serializable);
                break;
            case 2:
                Serializable serializable2 = this.match;
                Intrinsics.checkNotNull(serializable2, "null cannot be cast to non-null type com.example.yada.LudoMatch");
                GameScreensKt.renderLudo(this, linearLayoutColumn2, (LudoMatch) serializable2);
                break;
            case 3:
                Serializable serializable3 = this.match;
                Intrinsics.checkNotNull(serializable3, "null cannot be cast to non-null type com.example.yada.ChessMatch");
                GameScreensKt.renderChess(this, linearLayoutColumn2, (ChessMatch) serializable3);
                break;
        }
        if (game != null && this.gameScroll > 0) {
            scrollView.post(new Runnable() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda10
                @Override // java.lang.Runnable
                public final void run() {
                    scrollView.scrollTo(0, this.gameScroll);
                }
            });
        }
        scheduleComputer();
    }

    private final FrameLayout header() {
        FrameLayout frameLayout;
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutFrame = ui$app.frame();
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.cell$default(ui$app, linearLayoutRow, YadaUi.brand$default(ui$app, null, 1, null), 47, 47, 0, 0.0f, 24, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, "يادا", 28, Palette.INSTANCE.getLightGold(), TypedValues.TransitionType.TYPE_DURATION, 0, 16, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, "نادي الألعاب", 12, Palette.INSTANCE.getMuted(), 600, 0, 16, null), 0, 0, 6, null);
        Unit unit = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutColumn, 0, 0, 10, 0.0f, 22, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutFrame, linearLayoutRow, -2, -2, 21, 0, 0, 19, 0, 176, null);
        FrameLayout frameLayoutIconButton = ui$app.iconButton(Glyph.BELL, "الإشعارات", new MainActivity$header$1$1$notice$1(this));
        if (getProfile().getBoolean("seen_welcome", false)) {
            frameLayout = frameLayoutIconButton;
        } else {
            View viewSpace = ui$app.space();
            viewSpace.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getLightGold(), 5, Palette.INSTANCE.getBackground(), null, null, 24, null));
            Unit unit3 = Unit.INSTANCE;
            YadaUi.place$default(ui$app, frameLayoutIconButton, viewSpace, 8, 8, 0, 0, 8, 8, 0, 152, null);
            frameLayout = frameLayoutIconButton;
        }
        YadaUi.place$default(ui$app, frameLayoutFrame, frameLayout, 46, 46, 19, 19, 0, 0, 0, 224, null);
        return frameLayoutFrame;
    }

    private final void home(LinearLayout content) {
        YadaUi ui$app = getUi$app();
        YadaUi.block$default(ui$app, content, hero(), getResources().getConfiguration().screenWidthDp < 360 ? 224 : 246, 0, 4, null);
        ui$app.block(content, section("الألعاب", "كل الألعاب", new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda2
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return MainActivity.home$lambda$21$lambda$17(this.f$0);
            }
        }), 43, 19);
        LinearLayout linearLayoutRow = ui$app.row();
        int i = 0;
        for (Object obj : Game.getEntries()) {
            int i2 = i + 1;
            if (i < 0) {
                CollectionsKt.throwIndexOverflow();
            }
            ui$app.cell(linearLayoutRow, gameCard((Game) obj), 0, -1, i == 0 ? 0 : 9, 1.0f);
            i = i2;
        }
        Unit unit = Unit.INSTANCE;
        ui$app.block(content, linearLayoutRow, 163, 5);
        ui$app.block(content, section$default(this, "طاولات الأصدقاء", null, null, 6, null), 42, 21);
        ui$app.block(content, tableCard("العب مع صديق", "لاعبان على الجهاز نفسه", "اختر اللعبة", new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda3
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return MainActivity.home$lambda$21$lambda$20(this.f$0);
            }
        }), 117, 5);
    }

    static final Unit home$lambda$21$lambda$17(MainActivity this$0) {
        this$0.selectTab(Tab.GAMES);
        return Unit.INSTANCE;
    }

    static final Unit home$lambda$21$lambda$20(MainActivity this$0) {
        this$0.selectTab(Tab.TABLES);
        return Unit.INSTANCE;
    }

    private final FrameLayout hero() {
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutCard$default = YadaUi.card$default(ui$app, 0, 26, Palette.INSTANCE.getGoldOutline(), 1, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default, ui$app.artwork(R.drawable.hero_art), -1, -1, 0, 0, 0, 0, 0, 248, null);
        View viewSpace = ui$app.space();
        viewSpace.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getBackground(), 0, 0, new int[]{-15725303, 1712327945, 1051913}, GradientDrawable.Orientation.RIGHT_LEFT, 4, null));
        Unit unit = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, viewSpace, -1, -1, 0, 0, 0, 0, 0, 248, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        linearLayoutColumn.setGravity(5);
        LinearLayout linearLayoutRow = ui$app.row();
        linearLayoutRow.setGravity(21);
        LinearLayout linearLayoutRow2 = ui$app.row();
        YadaUi.inset$default(ui$app, linearLayoutRow2, 8, 0, 2, null);
        linearLayoutRow2.setBackground(YadaUi.box$default(ui$app, -14411250, 15, -10008282, null, null, 24, null));
        YadaUi.cell$default(ui$app, linearLayoutRow2, ui$app.icon(Glyph.SPARK, Palette.INSTANCE.getLightGold(), 11), 12, -1, 0, 0.0f, 24, null);
        YadaUi.cell$default(ui$app, linearLayoutRow2, YadaUi.label$default(ui$app, "اللعبة المميّزة", 11, Palette.INSTANCE.getLightGold(), 600, 0, 16, null), 0, -1, 4, 0.0f, 18, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutRow2, 0, 25, 0, 0.0f, 26, null);
        Unit unit3 = Unit.INSTANCE;
        YadaUi.block$default(ui$app, linearLayoutColumn, linearLayoutRow, 25, 0, 4, null);
        TextView textViewLabel$default = YadaUi.label$default(ui$app, "ليلة\nالدومينو", 38, Palette.INSTANCE.getText(), TypedValues.TransitionType.TYPE_DURATION, 0, 16, null);
        textViewLabel$default.setLineSpacing(0.0f, 0.9f);
        Unit unit4 = Unit.INSTANCE;
        YadaUi.block$default(ui$app, linearLayoutColumn, textViewLabel$default, 0, 8, 2, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, "جولة ضد الكمبيوتر", 13, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 7, 2, null);
        LinearLayout linearLayoutRow3 = ui$app.row();
        linearLayoutRow3.setGravity(21);
        YadaUi.cell$default(ui$app, linearLayoutRow3, YadaUi.button$default(ui$app, "العب الآن", Glyph.ARROW, false, new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda8
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return MainActivity.hero$lambda$30$lambda$29$lambda$28$lambda$27$lambda$26(this.f$0);
            }
        }, 4, null), 115, 42, 0, 0.0f, 24, null);
        Unit unit5 = Unit.INSTANCE;
        ui$app.block(linearLayoutColumn, linearLayoutRow3, 42, 14);
        YadaUi.place$default(ui$app, frameLayoutCard$default, linearLayoutColumn, -2, -2, 21, 0, 0, 17, 0, 176, null);
        frameLayoutCard$default.setForeground(YadaUi.box$default(ui$app, 0, 26, Palette.INSTANCE.getGoldOutline(), null, null, 24, null));
        return frameLayoutCard$default;
    }

    static final Unit hero$lambda$30$lambda$29$lambda$28$lambda$27$lambda$26(MainActivity this$0) {
        startGame$app$default(this$0, Game.DOMINO, false, 2, null);
        return Unit.INSTANCE;
    }

    private final LinearLayout section(String name, String link, Function0<Unit> action) {
        YadaUi ui$app = getUi$app();
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.cell$default(ui$app, linearLayoutRow, YadaUi.label$default(ui$app, name, 24, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, -1, 0, 1.0f, 8, null);
        if (link != null) {
            LinearLayout linearLayoutRow2 = ui$app.row();
            YadaUi.cell$default(ui$app, linearLayoutRow2, YadaUi.label$default(ui$app, link, 12, Palette.INSTANCE.getGold(), 600, 0, 16, null), 0, -1, 0, 0.0f, 26, null);
            YadaUi.cell$default(ui$app, linearLayoutRow2, ui$app.icon(Glyph.LEFT, Palette.INSTANCE.getGold(), 14), 14, -1, 3, 0.0f, 16, null);
            ui$app.action(linearLayoutRow2, link, action);
            Unit unit = Unit.INSTANCE;
            YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutRow2, 0, -1, 0, 0.0f, 26, null);
        }
        return linearLayoutRow;
    }

    /* JADX WARN: Multi-variable type inference failed */
    static /* synthetic */ LinearLayout section$default(MainActivity mainActivity, String str, String str2, Function0 function0, int i, Object obj) {
        if ((i & 2) != 0) {
            str2 = null;
        }
        if ((i & 4) != 0) {
            function0 = new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda7
                @Override // kotlin.jvm.functions.Function0
                public final Object invoke() {
                    return Unit.INSTANCE;
                }
            };
        }
        return mainActivity.section(str, str2, function0);
    }

    private final FrameLayout gameCard(final Game game) {
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutCard$default = YadaUi.card$default(ui$app, 0, 16, 0, 5, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default, ui$app.artwork(game.getArt()), -1, 110, 0, 0, 0, 0, 0, 248, null);
        View viewSpace = ui$app.space();
        viewSpace.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getSurface(), 0, 0, new int[]{1446672, -15330544}, GradientDrawable.Orientation.TOP_BOTTOM, 4, null));
        Unit unit = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, viewSpace, -1, 27, 0, 0, 84, 0, 0, 216, null);
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.inset$default(ui$app, linearLayoutRow, 8, 0, 2, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, YadaUi.label$default(ui$app, game.getTitle(), 16, Palette.INSTANCE.getText(), TypedValues.TransitionType.TYPE_DURATION, 0, 16, null), 0, -1, 0, 1.0f, 8, null);
        FrameLayout frameLayoutCard$default2 = YadaUi.card$default(ui$app, Palette.INSTANCE.getRaised(), 14, 0, 4, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default2, ui$app.icon(Glyph.PLAY, Palette.INSTANCE.getGold(), 13), -1, -1, 0, 0, 0, 0, 0, 248, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, frameLayoutCard$default2, 27, 27, 0, 0.0f, 24, null);
        Unit unit3 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, linearLayoutRow, -1, 49, 83, 0, 0, 0, 0, 240, null);
        ui$app.action(frameLayoutCard$default, game.getTitle(), new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda12
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return MainActivity.gameCard$lambda$40$lambda$39$lambda$38(this.f$0, game);
            }
        });
        return frameLayoutCard$default;
    }

    static final Unit gameCard$lambda$40$lambda$39$lambda$38(MainActivity this$0, Game $game) {
        startGame$app$default(this$0, $game, false, 2, null);
        return Unit.INSTANCE;
    }

    private final FrameLayout tableCard(String title, String detail, String buttonLabel, Function0<Unit> onClick) {
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutCard = ui$app.card(-15265267, 20, -12111072);
        YadaUi.place$default(ui$app, frameLayoutCard, ui$app.artwork(R.drawable.room_art), -1, -1, 0, 0, 0, 0, 0, 248, null);
        View viewSpace = ui$app.space();
        viewSpace.setBackground(YadaUi.box$default(ui$app, Palette.INSTANCE.getBackground(), 0, 0, new int[]{-14608626, -300149747, 270604302}, GradientDrawable.Orientation.RIGHT_LEFT, 4, null));
        Unit unit = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard, viewSpace, -1, -1, 0, 0, 0, 0, 0, 248, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        linearLayoutColumn.setGravity(5);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, title, 19, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, detail, 12, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 1, 2, null);
        LinearLayout linearLayoutRow = ui$app.row();
        linearLayoutRow.setGravity(21);
        YadaUi.cell$default(ui$app, linearLayoutRow, YadaUi.label$default(ui$app, buttonLabel, 12, Palette.INSTANCE.getLightGold(), TypedValues.TransitionType.TYPE_DURATION, 0, 16, null), 0, -1, 0, 0.0f, 26, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.icon(Glyph.ARROW, Palette.INSTANCE.getLightGold(), 13), 15, -1, 6, 0.0f, 16, null);
        Unit unit2 = Unit.INSTANCE;
        ui$app.block(linearLayoutColumn, linearLayoutRow, 19, 6);
        Unit unit3 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard, linearLayoutColumn, -2, -2, 21, 0, 0, 15, 0, 176, null);
        ui$app.action(frameLayoutCard, title, onClick);
        return frameLayoutCard;
    }

    private final void games(LinearLayout content) {
        YadaUi ui$app = getUi$app();
        YadaUi.block$default(ui$app, content, pageTitle$app("الألعاب", "اختر لعبة لتبدأ جولة ضد الكمبيوتر."), 0, 6, 2, null);
        Iterator<Game> it = Game.getEntries().iterator();
        while (it.hasNext()) {
            ui$app.block(content, gameListCard((Game) it.next(), false), 113, 13);
        }
    }

    private final void tables(LinearLayout content) {
        YadaUi ui$app = getUi$app();
        YadaUi.block$default(ui$app, content, pageTitle$app("طاولات الأصدقاء", "اختر لعبة وتبادلا الأدوار على هذا الجهاز."), 0, 6, 2, null);
        Iterator<Game> it = Game.getEntries().iterator();
        while (it.hasNext()) {
            ui$app.block(content, gameListCard((Game) it.next(), true), 113, 13);
        }
    }

    private final FrameLayout gameListCard(final Game item, final boolean withFriend) {
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutCard$default = YadaUi.card$default(ui$app, 0, 19, 0, 5, null);
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.inset$default(ui$app, linearLayoutRow, 10, 0, 2, null);
        FrameLayout frameLayoutCard$default2 = YadaUi.card$default(ui$app, 0, 14, 0, 5, null);
        YadaUi.place$default(ui$app, frameLayoutCard$default2, ui$app.artwork(item.getArt()), -1, -1, 0, 0, 0, 0, 0, 248, null);
        Unit unit = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, frameLayoutCard$default2, 111, 89, 0, 0.0f, 24, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, item.getTitle(), 22, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, item.getDescription(), 13, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 3, 2, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutColumn, 0, 0, 12, 1.0f, 4, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.icon(Glyph.LEFT, Palette.INSTANCE.getGold(), 18), 24, -1, 5, 0.0f, 16, null);
        Unit unit3 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, linearLayoutRow, -1, -1, 0, 0, 0, 0, 0, 248, null);
        ui$app.action(frameLayoutCard$default, item.getTitle(), new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda5
            @Override // kotlin.jvm.functions.Function0
            public final Object invoke() {
                return MainActivity.gameListCard$lambda$55$lambda$54$lambda$53(this.f$0, item, withFriend);
            }
        });
        return frameLayoutCard$default;
    }

    static final Unit gameListCard$lambda$55$lambda$54$lambda$53(MainActivity this$0, Game $item, boolean $withFriend) {
        this$0.startGame$app($item, $withFriend);
        return Unit.INSTANCE;
    }

    private final FrameLayout navigation() {
        LinearLayout linearLayout;
        FrameLayout frameLayout;
        YadaUi ui$app = getUi$app();
        FrameLayout frameLayoutFrame = ui$app.frame();
        frameLayoutFrame.setBackgroundColor(-15658994);
        boolean z = false;
        YadaUi.place$default(ui$app, frameLayoutFrame, YadaUi.hairline$default(ui$app, 0, 1, null), -1, 1, 0, 0, 0, 0, 0, 248, null);
        LinearLayout linearLayoutRow = ui$app.row();
        LinearLayout linearLayout2 = linearLayoutRow;
        linearLayout2.setPadding(ui$app.dp(10), 0, ui$app.dp(10), 0);
        for (final Tab tab : Tab.getEntries()) {
            boolean z2 = this.tab == tab ? true : z;
            Palette palette = Palette.INSTANCE;
            int lightGold = z2 ? palette.getLightGold() : palette.getMuted();
            LinearLayout linearLayoutColumn = ui$app.column();
            linearLayoutColumn.setGravity(17);
            FrameLayout frameLayoutFrame2 = ui$app.frame();
            FrameLayout frameLayoutFrame3 = ui$app.frame();
            if (z2) {
                linearLayout = linearLayoutColumn;
                frameLayout = frameLayoutFrame3;
                frameLayout.setBackground(YadaUi.box$default(ui$app, -13753836, 12, -12045797, null, null, 24, null));
            } else {
                linearLayout = linearLayoutColumn;
                frameLayout = frameLayoutFrame3;
            }
            LinearLayout linearLayout3 = linearLayout2;
            FrameLayout frameLayout2 = frameLayoutFrame;
            YadaUi.place$default(ui$app, frameLayout, ui$app.icon(tab.getGlyph(), lightGold, 21), -1, -1, 0, 0, 0, 0, 0, 248, null);
            YadaUi.place$default(ui$app, frameLayoutFrame2, frameLayoutFrame3, 48, 30, 17, 0, 0, 0, 0, 240, null);
            Unit unit = Unit.INSTANCE;
            LinearLayout linearLayout4 = linearLayout;
            YadaUi.block$default(ui$app, linearLayout4, frameLayoutFrame2, 30, 0, 4, null);
            ui$app.block(linearLayout4, ui$app.label(tab.getTitle(), 11, lightGold, z2 ? TypedValues.TransitionType.TYPE_DURATION : 600, 17), 16, 2);
            ui$app.action(linearLayout4, tab.getTitle(), new Function0() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda11
                @Override // kotlin.jvm.functions.Function0
                public final Object invoke() {
                    return MainActivity.navigation$lambda$63$lambda$62$lambda$61$lambda$60$lambda$59$lambda$58(this.f$0, tab);
                }
            });
            linearLayout4.setSelected(z2);
            Unit unit2 = Unit.INSTANCE;
            YadaUi.cell$default(ui$app, linearLayout3, linearLayoutColumn, 0, -1, 0, 1.0f, 8, null);
            frameLayoutFrame = frameLayout2;
            linearLayout2 = linearLayout3;
            z = false;
        }
        FrameLayout frameLayout3 = frameLayoutFrame;
        Unit unit3 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutFrame, linearLayoutRow, -1, -1, 0, 0, 0, 0, 0, 248, null);
        return frameLayout3;
    }

    static final Unit navigation$lambda$63$lambda$62$lambda$61$lambda$60$lambda$59$lambda$58(MainActivity this$0, Tab $item) {
        this$0.selectTab($item);
        return Unit.INSTANCE;
    }

    private final void profilePage(LinearLayout content) {
        YadaUi ui$app = getUi$app();
        YadaUi.block$default(ui$app, content, pageTitle$app("حسابي", "اسمك وإحصاءات اللعب على هذا الجهاز."), 0, 6, 2, null);
        FrameLayout frameLayoutCard$default = YadaUi.card$default(ui$app, 0, 0, 0, 7, null);
        LinearLayout linearLayoutRow = ui$app.row();
        YadaUi.inset$default(ui$app, linearLayoutRow, 13, 0, 2, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, YadaUi.brand$default(ui$app, null, 1, null), 61, 61, 0, 0.0f, 24, null);
        LinearLayout linearLayoutColumn = ui$app.column();
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, getPlayerName(), 23, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, "عضو في نادي يادا", 13, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 4, 2, null);
        Unit unit = Unit.INSTANCE;
        YadaUi.cell$default(ui$app, linearLayoutRow, linearLayoutColumn, 0, 0, 12, 1.0f, 4, null);
        YadaUi.cell$default(ui$app, linearLayoutRow, ui$app.iconButton(Glyph.EDIT, "تعديل اسم اللاعب", new MainActivity$profilePage$1$1$1$2(this)), 46, 46, 0, 0.0f, 24, null);
        Unit unit2 = Unit.INSTANCE;
        YadaUi.place$default(ui$app, frameLayoutCard$default, linearLayoutRow, -1, -1, 0, 0, 0, 0, 0, 248, null);
        YadaUi yadaUi = ui$app;
        Unit unit3 = Unit.INSTANCE;
        yadaUi.block(content, frameLayoutCard$default, 95, 16);
        yadaUi.block(content, section$default(this, "الجولات المكتملة", null, null, 6, null), 43, 19);
        for (Game game : Game.getEntries()) {
            YadaUi yadaUi2 = yadaUi;
            FrameLayout frameLayoutCard$default2 = YadaUi.card$default(yadaUi2, 0, 14, 0, 5, null);
            LinearLayout linearLayoutRow2 = yadaUi2.row();
            YadaUi.inset$default(yadaUi2, linearLayoutRow2, 13, 0, 2, null);
            YadaUi.cell$default(yadaUi2, linearLayoutRow2, yadaUi2.icon(Glyph.TROPHY, Palette.INSTANCE.getGold(), 19), 22, -1, 0, 0.0f, 24, null);
            yadaUi2.cell(linearLayoutRow2, YadaUi.label$default(yadaUi2, game.getTitle(), 16, 0, 600, 0, 20, null), 0, -1, 8, 1.0f);
            YadaUi.cell$default(yadaUi2, linearLayoutRow2, YadaUi.label$default(yadaUi2, number$app(gamesPlayed(game)), 19, Palette.INSTANCE.getLightGold(), TypedValues.TransitionType.TYPE_DURATION, 0, 16, null), 0, -1, 0, 0.0f, 26, null);
            Unit unit4 = Unit.INSTANCE;
            YadaUi.place$default(yadaUi2, frameLayoutCard$default2, linearLayoutRow2, -1, -1, 0, 0, 0, 0, 0, 248, null);
            Unit unit5 = Unit.INSTANCE;
            yadaUi2.block(content, frameLayoutCard$default2, 55, 7);
            yadaUi = yadaUi2;
        }
    }

    public final LinearLayout pageTitle$app(String title, String subtitle) {
        Intrinsics.checkNotNullParameter(title, "title");
        Intrinsics.checkNotNullParameter(subtitle, "subtitle");
        YadaUi ui$app = getUi$app();
        LinearLayout linearLayoutColumn = ui$app.column();
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, title, 29, 0, TypedValues.TransitionType.TYPE_DURATION, 0, 20, null), 0, 0, 6, null);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, subtitle, 14, Palette.INSTANCE.getMuted(), 0, 0, 24, null), 0, 3, 2, null);
        return linearLayoutColumn;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public final void editName() {
        final EditText input = new EditText(this);
        input.setSingleLine();
        input.setText(getPlayerName());
        input.selectAll();
        input.setFilters(new InputFilter.LengthFilter[]{new InputFilter.LengthFilter(22)});
        input.setGravity(21);
        input.setTextDirection(7);
        input.setTextColor(Palette.INSTANCE.getText());
        input.setContentDescription("اسم اللاعب");
        LinearLayout linearLayoutColumn = getUi$app().column();
        YadaUi ui$app = getUi$app();
        ui$app.inset(linearLayoutColumn, 20, 12);
        YadaUi.block$default(ui$app, linearLayoutColumn, input, 52, 0, 4, null);
        final AlertDialog dialog = dialogBuilder$app().setTitle("اسم اللاعب").setView(linearLayoutColumn).setNegativeButton("إلغاء", (DialogInterface.OnClickListener) null).setPositiveButton("حفظ", (DialogInterface.OnClickListener) null).create();
        Window window = dialog.getWindow();
        if (window != null) {
            window.setSoftInputMode(5);
        }
        dialog.show();
        input.requestFocus();
        dialog.getButton(-1).setOnClickListener(new View.OnClickListener() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda1
            @Override // android.view.View.OnClickListener
            public final void onClick(View view) {
                MainActivity.editName$lambda$76(input, this, dialog, view);
            }
        });
    }

    static final void editName$lambda$76(EditText $input, MainActivity this$0, AlertDialog $dialog, View it) {
        String name = StringsKt.trim((CharSequence) $input.getText().toString()).toString();
        if (StringsKt.isBlank(name)) {
            $input.setError("أدخل اسمًا للمتابعة");
            return;
        }
        this$0.getProfile().edit().putString("player_name", name).apply();
        $dialog.dismiss();
        this$0.render();
    }

    /* JADX INFO: Access modifiers changed from: private */
    public final void showNotices() {
        getProfile().edit().putBoolean("seen_welcome", true).apply();
        render();
        panel$app$default(this, "الإشعارات", "أهلًا بك في نادي يادا. يمكنك اللعب ضد الكمبيوتر أو مشاركة الجهاز مع صديق.", null, null, 12, null);
    }

    /* JADX WARN: Multi-variable type inference failed */
    public static /* synthetic */ void panel$app$default(MainActivity mainActivity, String str, String str2, String str3, Function0 function0, int i, Object obj) {
        if ((i & 4) != 0) {
            str3 = "تم";
        }
        if ((i & 8) != 0) {
            function0 = null;
        }
        mainActivity.panel$app(str, str2, str3, function0);
    }

    public final void panel$app(String title, String detail, String confirm, final Function0<Unit> action) {
        Intrinsics.checkNotNullParameter(title, "title");
        Intrinsics.checkNotNullParameter(detail, "detail");
        Intrinsics.checkNotNullParameter(confirm, "confirm");
        LinearLayout linearLayoutColumn = getUi$app().column();
        YadaUi ui$app = getUi$app();
        ui$app.inset(linearLayoutColumn, 23, 14);
        YadaUi.block$default(ui$app, linearLayoutColumn, YadaUi.label$default(ui$app, detail, 16, Palette.INSTANCE.getSecondary(), 0, 0, 24, null), 0, 0, 6, null);
        AlertDialog.Builder builder = dialogBuilder$app().setTitle(title).setView(linearLayoutColumn).setPositiveButton(confirm, new DialogInterface.OnClickListener() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda9
            @Override // android.content.DialogInterface.OnClickListener
            public final void onClick(DialogInterface dialogInterface, int i) {
                MainActivity.panel$lambda$79(action, dialogInterface, i);
            }
        });
        if (action != null) {
            builder.setNegativeButton("إلغاء", (DialogInterface.OnClickListener) null);
        }
        builder.show();
    }

    static final void panel$lambda$79(Function0 $action, DialogInterface dialogInterface, int i) {
        if ($action != null) {
            $action.invoke();
        }
    }

    public final AlertDialog.Builder dialogBuilder$app() {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setOnDismissListener(new DialogInterface.OnDismissListener() { // from class: com.example.yada.MainActivity$$ExternalSyntheticLambda4
            @Override // android.content.DialogInterface.OnDismissListener
            public final void onDismiss(DialogInterface dialogInterface) {
                MainActivity.dialogBuilder$lambda$81$lambda$80(this.f$0, dialogInterface);
            }
        });
        return builder;
    }

    static final void dialogBuilder$lambda$81$lambda$80(MainActivity this$0, DialogInterface it) {
        FrameLayout frameLayout = this$0.windowContent;
        if (frameLayout == null) {
            Intrinsics.throwUninitializedPropertyAccessException("windowContent");
            frameLayout = null;
        }
        ViewCompat.requestApplyInsets(frameLayout);
    }

    /* JADX INFO: compiled from: MainActivity.kt */
    @Metadata(d1 = {"\u0000\u0012\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\b\u0003\n\u0002\u0010\b\n\u0000\b\u0082\u0003\u0018\u00002\u00020\u0001B\t\b\u0002¢\u0006\u0004\b\u0002\u0010\u0003R\u000e\u0010\u0004\u001a\u00020\u0005X\u0086T¢\u0006\u0002\n\u0000¨\u0006\u0006"}, d2 = {"Lcom/example/yada/MainActivity$Companion;", "", "<init>", "()V", "GAME_SCROLL_ID", "", "app"}, k = 1, mv = {2, 2, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    private static final class Companion {
        public /* synthetic */ Companion(DefaultConstructorMarker defaultConstructorMarker) {
            this();
        }

        private Companion() {
        }
    }
}
