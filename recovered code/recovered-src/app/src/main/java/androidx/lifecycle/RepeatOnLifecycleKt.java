package androidx.lifecycle;

import androidx.constraintlayout.widget.ConstraintLayout;
import java.util.concurrent.CancellationException;
import kotlin.Metadata;
import kotlin.Result;
import kotlin.ResultKt;
import kotlin.Unit;
import kotlin.coroutines.Continuation;
import kotlin.coroutines.intrinsics.IntrinsicsKt;
import kotlin.coroutines.jvm.internal.DebugMetadata;
import kotlin.coroutines.jvm.internal.DebugProbesKt;
import kotlin.coroutines.jvm.internal.SuspendLambda;
import kotlin.jvm.functions.Function2;
import kotlin.jvm.internal.Intrinsics;
import kotlin.jvm.internal.Ref;
import kotlinx.coroutines.BuildersKt;
import kotlinx.coroutines.BuildersKt__Builders_commonKt;
import kotlinx.coroutines.CancellableContinuation;
import kotlinx.coroutines.CancellableContinuationImpl;
import kotlinx.coroutines.CoroutineScope;
import kotlinx.coroutines.CoroutineScopeKt;
import kotlinx.coroutines.Dispatchers;
import kotlinx.coroutines.Job;
import kotlinx.coroutines.sync.Mutex;
import kotlinx.coroutines.sync.MutexKt;

/* JADX INFO: compiled from: RepeatOnLifecycle.kt */
/* JADX INFO: loaded from: classes.dex */
@Metadata(d1 = {"\u00000\n\u0000\n\u0002\u0010\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\u001aC\u0010\u0000\u001a\u00020\u0001*\u00020\u00022\u0006\u0010\u0003\u001a\u00020\u00042'\u0010\u0005\u001a#\b\u0001\u0012\u0004\u0012\u00020\u0007\u0012\n\u0012\b\u0012\u0004\u0012\u00020\u00010\b\u0012\u0006\u0012\u0004\u0018\u00010\t0\u0006¢\u0006\u0002\b\nH\u0086@¢\u0006\u0002\u0010\u000b\u001aC\u0010\u0000\u001a\u00020\u0001*\u00020\f2\u0006\u0010\u0003\u001a\u00020\u00042'\u0010\u0005\u001a#\b\u0001\u0012\u0004\u0012\u00020\u0007\u0012\n\u0012\b\u0012\u0004\u0012\u00020\u00010\b\u0012\u0006\u0012\u0004\u0018\u00010\t0\u0006¢\u0006\u0002\b\nH\u0086@¢\u0006\u0002\u0010\r¨\u0006\u000e"}, d2 = {"repeatOnLifecycle", "", "Landroidx/lifecycle/Lifecycle;", "state", "Landroidx/lifecycle/Lifecycle$State;", "block", "Lkotlin/Function2;", "Lkotlinx/coroutines/CoroutineScope;", "Lkotlin/coroutines/Continuation;", "", "Lkotlin/ExtensionFunctionType;", "(Landroidx/lifecycle/Lifecycle;Landroidx/lifecycle/Lifecycle$State;Lkotlin/jvm/functions/Function2;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "Landroidx/lifecycle/LifecycleOwner;", "(Landroidx/lifecycle/LifecycleOwner;Landroidx/lifecycle/Lifecycle$State;Lkotlin/jvm/functions/Function2;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "lifecycle-runtime"}, k = 2, mv = {2, 0, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
public final class RepeatOnLifecycleKt {
    public static final Object repeatOnLifecycle(Lifecycle $this$repeatOnLifecycle, Lifecycle.State state, Function2<? super CoroutineScope, ? super Continuation<? super Unit>, ? extends Object> function2, Continuation<? super Unit> continuation) {
        if (!(state != Lifecycle.State.INITIALIZED)) {
            throw new IllegalArgumentException("repeatOnLifecycle cannot start work with the INITIALIZED lifecycle state.".toString());
        }
        if ($this$repeatOnLifecycle.getState() == Lifecycle.State.DESTROYED) {
            return Unit.INSTANCE;
        }
        Object objCoroutineScope = CoroutineScopeKt.coroutineScope(new AnonymousClass3($this$repeatOnLifecycle, state, function2, null), continuation);
        return objCoroutineScope == IntrinsicsKt.getCOROUTINE_SUSPENDED() ? objCoroutineScope : Unit.INSTANCE;
    }

    /* JADX INFO: renamed from: androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3, reason: invalid class name */
    /* JADX INFO: compiled from: RepeatOnLifecycle.kt */
    @Metadata(d1 = {"\u0000\n\n\u0000\n\u0002\u0010\u0002\n\u0002\u0018\u0002\u0010\u0000\u001a\u00020\u0001*\u00020\u0002H\n"}, d2 = {"<anonymous>", "", "Lkotlinx/coroutines/CoroutineScope;"}, k = 3, mv = {2, 0, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
    @DebugMetadata(c = "androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3", f = "RepeatOnLifecycle.kt", i = {}, l = {83}, m = "invokeSuspend", n = {}, s = {}, v = 1)
    static final class AnonymousClass3 extends SuspendLambda implements Function2<CoroutineScope, Continuation<? super Unit>, Object> {
        final /* synthetic */ Function2<CoroutineScope, Continuation<? super Unit>, Object> $block;
        final /* synthetic */ Lifecycle.State $state;
        final /* synthetic */ Lifecycle $this_repeatOnLifecycle;
        private /* synthetic */ Object L$0;
        int label;

        /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
        /* JADX WARN: Multi-variable type inference failed */
        AnonymousClass3(Lifecycle lifecycle, Lifecycle.State state, Function2<? super CoroutineScope, ? super Continuation<? super Unit>, ? extends Object> function2, Continuation<? super AnonymousClass3> continuation) {
            super(2, continuation);
            this.$this_repeatOnLifecycle = lifecycle;
            this.$state = state;
            this.$block = function2;
        }

        @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
        public final Continuation<Unit> create(Object obj, Continuation<?> continuation) {
            AnonymousClass3 anonymousClass3 = new AnonymousClass3(this.$this_repeatOnLifecycle, this.$state, this.$block, continuation);
            anonymousClass3.L$0 = obj;
            return anonymousClass3;
        }

        @Override // kotlin.jvm.functions.Function2
        public final Object invoke(CoroutineScope coroutineScope, Continuation<? super Unit> continuation) {
            return ((AnonymousClass3) create(coroutineScope, continuation)).invokeSuspend(Unit.INSTANCE);
        }

        /* JADX INFO: renamed from: androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1, reason: invalid class name */
        /* JADX INFO: compiled from: RepeatOnLifecycle.kt */
        @Metadata(d1 = {"\u0000\n\n\u0000\n\u0002\u0010\u0002\n\u0002\u0018\u0002\u0010\u0000\u001a\u00020\u0001*\u00020\u0002H\n"}, d2 = {"<anonymous>", "", "Lkotlinx/coroutines/CoroutineScope;"}, k = 3, mv = {2, 0, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
        @DebugMetadata(c = "androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1", f = "RepeatOnLifecycle.kt", i = {0, 0}, l = {161}, m = "invokeSuspend", n = {"launchedJob", "observer"}, s = {"L$0", "L$1"}, v = 1)
        static final class AnonymousClass1 extends SuspendLambda implements Function2<CoroutineScope, Continuation<? super Unit>, Object> {
            final /* synthetic */ CoroutineScope $$this$coroutineScope;
            final /* synthetic */ Function2<CoroutineScope, Continuation<? super Unit>, Object> $block;
            final /* synthetic */ Lifecycle.State $state;
            final /* synthetic */ Lifecycle $this_repeatOnLifecycle;
            Object L$0;
            Object L$1;
            Object L$2;
            Object L$3;
            Object L$4;
            Object L$5;
            int label;

            /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
            /* JADX WARN: Multi-variable type inference failed */
            AnonymousClass1(Lifecycle lifecycle, Lifecycle.State state, CoroutineScope coroutineScope, Function2<? super CoroutineScope, ? super Continuation<? super Unit>, ? extends Object> function2, Continuation<? super AnonymousClass1> continuation) {
                super(2, continuation);
                this.$this_repeatOnLifecycle = lifecycle;
                this.$state = state;
                this.$$this$coroutineScope = coroutineScope;
                this.$block = function2;
            }

            @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
            public final Continuation<Unit> create(Object obj, Continuation<?> continuation) {
                return new AnonymousClass1(this.$this_repeatOnLifecycle, this.$state, this.$$this$coroutineScope, this.$block, continuation);
            }

            @Override // kotlin.jvm.functions.Function2
            public final Object invoke(CoroutineScope coroutineScope, Continuation<? super Unit> continuation) {
                return ((AnonymousClass1) create(coroutineScope, continuation)).invokeSuspend(Unit.INSTANCE);
            }

            /* JADX WARN: Code duplicated, block: B:24:0x00cc  */
            /* JADX WARN: Code duplicated, block: B:27:0x00d5  */
            /* JADX WARN: Code duplicated, block: B:34:0x00ea  */
            /* JADX WARN: Code duplicated, block: B:37:0x00f3  */
            /* JADX WARN: Type inference failed for: r6v4, types: [T, androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1] */
            @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
            public final Object invokeSuspend(Object $result) throws Throwable {
                Ref.ObjectRef observer;
                Ref.ObjectRef launchedJob;
                Job job;
                LifecycleEventObserver it;
                Job job2;
                LifecycleEventObserver it2;
                Object coroutine_suspended = IntrinsicsKt.getCOROUTINE_SUSPENDED();
                switch (this.label) {
                    case 0:
                        ResultKt.throwOnFailure($result);
                        if (this.$this_repeatOnLifecycle.getState() == Lifecycle.State.DESTROYED) {
                            return Unit.INSTANCE;
                        }
                        final Ref.ObjectRef launchedJob2 = new Ref.ObjectRef();
                        observer = new Ref.ObjectRef();
                        try {
                            Lifecycle.State state = this.$state;
                            Lifecycle lifecycle = this.$this_repeatOnLifecycle;
                            final CoroutineScope coroutineScope = this.$$this$coroutineScope;
                            final Function2<CoroutineScope, Continuation<? super Unit>, Object> function2 = this.$block;
                            this.L$0 = launchedJob2;
                            this.L$1 = observer;
                            this.L$2 = state;
                            this.L$3 = lifecycle;
                            this.L$4 = coroutineScope;
                            this.L$5 = function2;
                            this.label = 1;
                            AnonymousClass1 uCont$iv = this;
                            CancellableContinuationImpl cancellable$iv = new CancellableContinuationImpl(IntrinsicsKt.intercepted(uCont$iv), 1);
                            cancellable$iv.initCancellability();
                            final CancellableContinuationImpl cont = cancellable$iv;
                            final Lifecycle.Event startWorkEvent = Lifecycle.Event.INSTANCE.upTo(state);
                            final Lifecycle.Event cancelWorkEvent = Lifecycle.Event.INSTANCE.downFrom(state);
                            final Mutex mutex = MutexKt.Mutex$default(false, 1, null);
                            observer.element = new LifecycleEventObserver() { // from class: androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1
                                /* JADX WARN: Type inference failed for: r0v5, types: [T, kotlinx.coroutines.Job] */
                                @Override // androidx.lifecycle.LifecycleEventObserver
                                public final void onStateChanged(LifecycleOwner lifecycleOwner, Lifecycle.Event event) {
                                    Intrinsics.checkNotNullParameter(lifecycleOwner, "<unused var>");
                                    Intrinsics.checkNotNullParameter(event, "event");
                                    if (event == startWorkEvent) {
                                        launchedJob2.element = BuildersKt__Builders_commonKt.launch$default(coroutineScope, null, null, new AnonymousClass1(mutex, function2, null), 3, null);
                                        return;
                                    }
                                    if (event == cancelWorkEvent) {
                                        Job job3 = launchedJob2.element;
                                        if (job3 != null) {
                                            Job.DefaultImpls.cancel$default(job3, (CancellationException) null, 1, (Object) null);
                                        }
                                        launchedJob2.element = null;
                                    }
                                    if (event == Lifecycle.Event.ON_DESTROY) {
                                        CancellableContinuation<Unit> cancellableContinuation = cont;
                                        Result.Companion companion = Result.INSTANCE;
                                        cancellableContinuation.resumeWith(Result.m457constructorimpl(Unit.INSTANCE));
                                    }
                                }

                                /* JADX INFO: renamed from: androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1, reason: invalid class name */
                                /* JADX INFO: compiled from: RepeatOnLifecycle.kt */
                                @Metadata(d1 = {"\u0000\n\n\u0000\n\u0002\u0010\u0002\n\u0002\u0018\u0002\u0010\u0000\u001a\u00020\u0001*\u00020\u0002H\n"}, d2 = {"<anonymous>", "", "Lkotlinx/coroutines/CoroutineScope;"}, k = 3, mv = {2, 0, 0}, xi = ConstraintLayout.LayoutParams.Table.LAYOUT_CONSTRAINT_VERTICAL_CHAINSTYLE)
                                @DebugMetadata(c = "androidx.lifecycle.RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1", f = "RepeatOnLifecycle.kt", i = {0, 1}, l = {166, 110}, m = "invokeSuspend", n = {"$this$withLock_u24default$iv", "$this$withLock_u24default$iv"}, s = {"L$0", "L$0"}, v = 1)
                                static final class AnonymousClass1 extends SuspendLambda implements Function2<CoroutineScope, Continuation<? super Unit>, Object> {
                                    final /* synthetic */ Function2<CoroutineScope, Continuation<? super Unit>, Object> $block;
                                    final /* synthetic */ Mutex $mutex;
                                    Object L$0;
                                    Object L$1;
                                    int label;

                                    /* JADX WARN: 'super' call moved to the top of the method (can break code semantics) */
                                    /* JADX WARN: Multi-variable type inference failed */
                                    AnonymousClass1(Mutex mutex, Function2<? super CoroutineScope, ? super Continuation<? super Unit>, ? extends Object> function2, Continuation<? super AnonymousClass1> continuation) {
                                        super(2, continuation);
                                        this.$mutex = mutex;
                                        this.$block = function2;
                                    }

                                    @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
                                    public final Continuation<Unit> create(Object obj, Continuation<?> continuation) {
                                        return new AnonymousClass1(this.$mutex, this.$block, continuation);
                                    }

                                    @Override // kotlin.jvm.functions.Function2
                                    public final Object invoke(CoroutineScope coroutineScope, Continuation<? super Unit> continuation) {
                                        return ((AnonymousClass1) create(coroutineScope, continuation)).invokeSuspend(Unit.INSTANCE);
                                    }

                                    /* JADX WARN: Code duplicated, block: B:19:0x0061 A[RETURN] */
                                    /* JADX WARN: Code duplicated, block: B:20:0x0062  */
                                    @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
                                    public final Object invokeSuspend(Object $result) throws Throwable {
                                        Function2<CoroutineScope, Continuation<? super Unit>, Object> function2;
                                        Object owner$iv;
                                        Mutex $this$withLock_u24default$iv;
                                        Mutex $this$withLock_u24default$iv2;
                                        Throwable th;
                                        Object owner$iv2;
                                        Mutex $this$withLock_u24default$iv3;
                                        RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1 repeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1;
                                        Object coroutine_suspended = IntrinsicsKt.getCOROUTINE_SUSPENDED();
                                        switch (this.label) {
                                            case 0:
                                                ResultKt.throwOnFailure($result);
                                                Mutex $this$withLock_u24default$iv4 = this.$mutex;
                                                function2 = this.$block;
                                                owner$iv = null;
                                                this.L$0 = $this$withLock_u24default$iv4;
                                                this.L$1 = function2;
                                                this.label = 1;
                                                if ($this$withLock_u24default$iv4.lock(null, this) == coroutine_suspended) {
                                                    return coroutine_suspended;
                                                }
                                                $this$withLock_u24default$iv = $this$withLock_u24default$iv4;
                                                $this$withLock_u24default$iv2 = null;
                                                try {
                                                    repeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1 = new RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1(function2, null);
                                                    this.L$0 = $this$withLock_u24default$iv;
                                                    this.L$1 = null;
                                                    this.label = 2;
                                                    if (CoroutineScopeKt.coroutineScope(repeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1, this) == coroutine_suspended) {
                                                        return coroutine_suspended;
                                                    }
                                                    owner$iv2 = owner$iv;
                                                    $this$withLock_u24default$iv3 = $this$withLock_u24default$iv;
                                                    Unit unit = Unit.INSTANCE;
                                                    $this$withLock_u24default$iv3.unlock(owner$iv2);
                                                    return Unit.INSTANCE;
                                                } catch (Throwable th2) {
                                                    th = th2;
                                                    owner$iv2 = owner$iv;
                                                    $this$withLock_u24default$iv3 = $this$withLock_u24default$iv;
                                                    $this$withLock_u24default$iv3.unlock(owner$iv2);
                                                    throw th;
                                                }
                                            case 1:
                                                $this$withLock_u24default$iv2 = null;
                                                function2 = (Function2) this.L$1;
                                                owner$iv = null;
                                                $this$withLock_u24default$iv = (Mutex) this.L$0;
                                                ResultKt.throwOnFailure($result);
                                                repeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1 = new RepeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1(function2, null);
                                                this.L$0 = $this$withLock_u24default$iv;
                                                this.L$1 = null;
                                                this.label = 2;
                                                if (CoroutineScopeKt.coroutineScope(repeatOnLifecycleKt$repeatOnLifecycle$3$1$1$1$1$1$1, this) == coroutine_suspended) {
                                                    return coroutine_suspended;
                                                }
                                                owner$iv2 = owner$iv;
                                                $this$withLock_u24default$iv3 = $this$withLock_u24default$iv;
                                                Unit unit2 = Unit.INSTANCE;
                                                $this$withLock_u24default$iv3.unlock(owner$iv2);
                                                return Unit.INSTANCE;
                                            case 2:
                                                owner$iv2 = null;
                                                $this$withLock_u24default$iv3 = (Mutex) this.L$0;
                                                try {
                                                    ResultKt.throwOnFailure($result);
                                                    Unit unit3 = Unit.INSTANCE;
                                                    $this$withLock_u24default$iv3.unlock(owner$iv2);
                                                    return Unit.INSTANCE;
                                                } catch (Throwable th3) {
                                                    th = th3;
                                                    $this$withLock_u24default$iv3.unlock(owner$iv2);
                                                    throw th;
                                                }
                                            default:
                                                throw new IllegalStateException("call to 'resume' before 'invoke' with coroutine");
                                        }
                                    }
                                }
                            };
                            T t = observer.element;
                            Intrinsics.checkNotNull(t, "null cannot be cast to non-null type androidx.lifecycle.LifecycleEventObserver");
                            lifecycle.addObserver((LifecycleEventObserver) t);
                            Object result = cancellable$iv.getResult();
                            if (result == IntrinsicsKt.getCOROUTINE_SUSPENDED()) {
                                DebugProbesKt.probeCoroutineSuspended(this);
                                break;
                            }
                            if (result == coroutine_suspended) {
                                return coroutine_suspended;
                            }
                            launchedJob = launchedJob2;
                            job2 = (Job) launchedJob.element;
                            if (job2 != null) {
                                Job.DefaultImpls.cancel$default(job2, (CancellationException) null, 1, (Object) null);
                            }
                            it2 = (LifecycleEventObserver) observer.element;
                            if (it2 != null) {
                                this.$this_repeatOnLifecycle.removeObserver(it2);
                            }
                            return Unit.INSTANCE;
                        } catch (Throwable th) {
                            th = th;
                            launchedJob = launchedJob2;
                            job = (Job) launchedJob.element;
                            if (job != null) {
                                Job.DefaultImpls.cancel$default(job, (CancellationException) null, 1, (Object) null);
                            }
                            it = (LifecycleEventObserver) observer.element;
                            if (it != null) {
                                this.$this_repeatOnLifecycle.removeObserver(it);
                            }
                            throw th;
                        }
                    case 1:
                        observer = (Ref.ObjectRef) this.L$1;
                        launchedJob = (Ref.ObjectRef) this.L$0;
                        try {
                            ResultKt.throwOnFailure($result);
                            job2 = (Job) launchedJob.element;
                            if (job2 != null) {
                                Job.DefaultImpls.cancel$default(job2, (CancellationException) null, 1, (Object) null);
                            }
                            it2 = (LifecycleEventObserver) observer.element;
                            if (it2 != null) {
                                this.$this_repeatOnLifecycle.removeObserver(it2);
                            }
                            return Unit.INSTANCE;
                        } catch (Throwable th2) {
                            th = th2;
                            job = (Job) launchedJob.element;
                            if (job != null) {
                                Job.DefaultImpls.cancel$default(job, (CancellationException) null, 1, (Object) null);
                            }
                            it = (LifecycleEventObserver) observer.element;
                            if (it != null) {
                                this.$this_repeatOnLifecycle.removeObserver(it);
                            }
                            throw th;
                        }
                    default:
                        throw new IllegalStateException("call to 'resume' before 'invoke' with coroutine");
                }
            }
        }

        @Override // kotlin.coroutines.jvm.internal.BaseContinuationImpl
        public final Object invokeSuspend(Object $result) {
            Object coroutine_suspended = IntrinsicsKt.getCOROUTINE_SUSPENDED();
            switch (this.label) {
                case 0:
                    ResultKt.throwOnFailure($result);
                    CoroutineScope $this$coroutineScope = (CoroutineScope) this.L$0;
                    this.label = 1;
                    if (BuildersKt.withContext(Dispatchers.getMain().getImmediate(), new AnonymousClass1(this.$this_repeatOnLifecycle, this.$state, $this$coroutineScope, this.$block, null), this) == coroutine_suspended) {
                        return coroutine_suspended;
                    }
                    break;
                case 1:
                    ResultKt.throwOnFailure($result);
                    break;
                default:
                    throw new IllegalStateException("call to 'resume' before 'invoke' with coroutine");
            }
            return Unit.INSTANCE;
        }
    }

    public static final Object repeatOnLifecycle(LifecycleOwner $this$repeatOnLifecycle, Lifecycle.State state, Function2<? super CoroutineScope, ? super Continuation<? super Unit>, ? extends Object> function2, Continuation<? super Unit> continuation) {
        Object objRepeatOnLifecycle = repeatOnLifecycle($this$repeatOnLifecycle.getLifecycle(), state, function2, continuation);
        return objRepeatOnLifecycle == IntrinsicsKt.getCOROUTINE_SUSPENDED() ? objRepeatOnLifecycle : Unit.INSTANCE;
    }
}
