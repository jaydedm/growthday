package com.growthday.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.ExperimentalMaterialApi
import androidx.compose.material.pullrefresh.PullRefreshIndicator
import androidx.compose.material.pullrefresh.pullRefresh
import androidx.compose.material.pullrefresh.rememberPullRefreshState
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.R
import com.growthday.enums.Entitlement
import com.growthday.enums.OfferPlacement
import com.growthday.extensions.TimeOfDay
import com.growthday.extensions.handleNavigation
import com.growthday.extensions.timeOfDay
import com.growthday.models.DashboardScreenModel
import com.growthday.models.state.DashboardCardState
import com.growthday.models.state.DashboardState
import com.growthday.models.state.DashboardUIState
import com.growthday.models.state.GrowthLoopState
import com.growthday.models.state.ProfileState
import com.growthday.models.state.StreakState
import com.growthday.navigation.DeepLinks
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.Neutral800
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.LockInPortraitMode
import com.growthday.utils.PlayerAwareScaffold
import com.growthday.utils.formattedAsYYYYMMDD
import com.growthday.views.CastButton
import com.growthday.views.LocalPaywallProviderModel
import com.growthday.views.SkeletonView
import com.growthday.views.dashboard.ActiveStreakIndicator
import com.growthday.views.dashboard.ChecklistCard
import com.growthday.views.dashboard.DailyFireCard
import com.growthday.views.dashboard.DashboardShelf
import com.growthday.views.dashboard.EveningReviewCard
import com.growthday.views.dashboard.FeaturedVideoCard
import com.growthday.views.dashboard.GrowthLoopBottomSheet
import com.growthday.views.dashboard.GrowthLoopCompletionModal
import com.growthday.views.dashboard.GrowthLoopStep
import com.growthday.views.dashboard.LeaderboardCard
import com.growthday.views.dashboard.MindsetCard
import kotlinx.coroutines.launch
import java.time.LocalTime
import java.util.Date

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun DashboardScreen(
    viewModel: DashboardScreenModel,
    cardScrollTarget: String? = null,
    navigateToLeaderboard: () -> Unit = {},
) {
    val state by viewModel.state.collectAsState()
    val scope = rememberCoroutineScope()
    val scrollState = rememberScrollState()
    val growthLoopState = (state as? DashboardState.Data)?.growthLoopState as? GrowthLoopState.Data
    val streakState = (state as? DashboardState.Data)?.streakState as? StreakState.Data
    var activeGrowthLoopStep by remember { mutableStateOf<GrowthLoopStep?>(null) }
    var isShowingCompletionModal by remember { mutableStateOf(false) }
    var currentShelf by remember { mutableStateOf(DashboardShelf.RECOMMENDED_VIDEOS) }
    val lazyListState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()
    val lifecycleState by LocalLifecycleOwner.current.lifecycle.currentStateFlow.collectAsState()

    LockInPortraitMode()

    LaunchedEffect(lifecycleState) {
        if (lifecycleState == Lifecycle.State.RESUMED) {
            viewModel.initialize()
        }
    }

    LaunchedEffect(
        growthLoopState?.isShowingCompletionModal
    ) {
        growthLoopState?.isShowingCompletionModal?.let {
            isShowingCompletionModal = it
            if (it) {
                viewModel.apply {
                    updateStreakState()
                    awardGrowthCoins()
                }
            }
        }
    }

    val scrolledPercentage by remember {
        derivedStateOf {
            if (lazyListState.layoutInfo.totalItemsCount == 0) 0f
            else lazyListState.firstVisibleItemIndex.toFloat() /
                lazyListState.layoutInfo.totalItemsCount.toFloat()
        }
    }

    val uiState = remember(scrolledPercentage, currentShelf) {
        DashboardUIState(
            // As user scrolls down, increase top bar opacity; decrease when scolling up
            topBarAlpha = scrolledPercentage * 2,

            // As user scrolls down, decrease background image opacity; increase when scolling up
            backgroundImageAlpha = if (scrollState.maxValue == 0) 1f
            else (scrollState.maxValue.toFloat() - scrollState.value.toFloat()) / scrollState.maxValue.toFloat(),

            currentShelf = currentShelf
        )
    }

    Box(modifier = Modifier.fillMaxSize()) {
        val pullRefreshState = rememberPullRefreshState(
            refreshing = false,
            onRefresh = {
                coroutineScope.launch {
                    viewModel.loadDashboardCards()
                    viewModel.initialize(forceUpdate = true)
                }
            }
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .pullRefresh(pullRefreshState)
        ) {
            BackgroundImage(alpha = uiState.backgroundImageAlpha)
            Column {
                StatusBarBackground(alpha = uiState.topBarAlpha)
                DashboardScaffold(
                    topBar = { TopBar(viewModel, uiState.topBarAlpha) }
                ) { padding ->
                    GrowthLoopBottomSheet(
                        step = activeGrowthLoopStep,
                        onClose = {
                            activeGrowthLoopStep = null
                        },
                        updateStep = {
                            activeGrowthLoopStep = it
                        }
                    )

                    GrowthLoopCompletionModal(
                        streakState = streakState,
                        isVisible = isShowingCompletionModal,
                        onViewLeaderboard = {
                            viewModel.hideGrowthLoopCompletionModal()
                            navigateToLeaderboard()
                        },
                        onDismiss = {
                            viewModel.hideGrowthLoopCompletionModal()
                        }
                    )
                    Content(
                        state = state,
                        uiState = uiState,
                        lazyListState = lazyListState,
                        onShelfSelected = { currentShelf = it },
                        navigateToLeaderboard = navigateToLeaderboard,
                        cardScrollTarget = cardScrollTarget,
                        onGrowthLoopStepSelected = {
                            scope.launch {
                                activeGrowthLoopStep = it
                                viewModel.recordGrowthLoopStepStarted(it.data.id)
                            }
                        },
                        modifier = Modifier.padding(
                            top = padding.calculateTopPadding(),
                        ),
                    )
                }
            }

            PullRefreshIndicator(
                refreshing = false,
                state = pullRefreshState,
                modifier = Modifier.align(Alignment.TopCenter)
            )
        }
    }
}

@Composable
private fun Content(
    state: DashboardState,
    uiState: DashboardUIState,
    lazyListState: LazyListState,
    onGrowthLoopStepSelected: (GrowthLoopStep) -> Unit,
    onShelfSelected: (DashboardShelf) -> Unit,
    modifier: Modifier,
    navigateToLeaderboard: () -> Unit = {},
    cardScrollTarget: String? = null,
) {
    LazyColumn(
        state = lazyListState,
        verticalArrangement = Arrangement.spacedBy(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .consumeWindowInsets(PaddingValues(bottom = (100).dp))
            .imePadding()
    ) {
        item {
            Spacer(modifier = Modifier.padding(top = 2.dp))
        }
        when (state) {
            is DashboardState.Data -> {
                item {
                    ShelfTabButtons(
                        currentShelf = uiState.currentShelf,
                        onShelfSelected = onShelfSelected,
                        recentlyPlayed = state.recentlyPlayed
                    )
                }

                item {
                    uiState.currentShelf.View(state.recentlyPlayed)
                }

                item {
                    ActiveStreakIndicator(state.streakState)
                }
                when (state.dashboardCardState) {
                    is DashboardCardState.Data -> {
                        item {
                            DailyFireCard(
                                cardState = state.dashboardCardState.dailyFireState,
                                growthLoopState = state.growthLoopState,
                                isScrollTarget = cardScrollTarget == DeepLinks.Authenticated.DAILY_FIRE.value,
                            )
                        }
                        item {
                            MindsetCard(
                                cardState = state.dashboardCardState.mindsetCardState,
                                growthLoopState = state.growthLoopState,
                                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                                isScrollTarget = cardScrollTarget == DeepLinks.Authenticated.MORNING_MINDSET.value
                            )
                        }
                        item {
                            ChecklistCard(
                                cardState = state.dashboardCardState.checklistCardState,
                                growthLoopState = state.growthLoopState,
                                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                                isScrollTarget = cardScrollTarget == DeepLinks.Authenticated.CHECKLIST.value
                            )
                        }
                        item {
                            FeaturedVideoCard(
                                cardState = state.dashboardCardState.featuredVideo,
                                growthLoopState = state.growthLoopState,
                                isScrollTarget = cardScrollTarget == DeepLinks.Authenticated.FEATURED_VIDEO.value
                            )
                        }
                        item {
                            EveningReviewCard(
                                cardState = state.dashboardCardState.eveningReviewCardState,
                                growthLoopState = state.growthLoopState,
                                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                                isScrollTarget = cardScrollTarget == DeepLinks.Authenticated.EVENING_REFLECTION.value
                            )
                        }
                    }

                    else -> {}
                }

                when (state.streakState) {
                    is StreakState.Data -> {
                        item {
                            LeaderboardCard(
                                streakState = state.streakState,
                                onClick = {
                                    navigateToLeaderboard()
                                }
                            )
                        }
                    }

                    else -> {}
                }
            }

            else -> {}
        }
    }
}

@Composable
private fun DashboardScaffold(
    topBar: @Composable () -> Unit,
    content: @Composable (PaddingValues) -> Unit,
) {
    val focusManager = LocalFocusManager.current
    LocalSoftwareKeyboardController.current
    PlayerAwareScaffold(
        containerColor = Color.Transparent,
        topBar = topBar,
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                detectTapGestures(
                    onTap = { focusManager.clearFocus() }
                )
            }
    ) { padding ->
        content(padding)
    }
}

@Composable
private fun ShelfTabButtons(
    currentShelf: DashboardShelf,
    onShelfSelected: (DashboardShelf) -> Unit,
    recentlyPlayed: List<RecentlyPlayed>?,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp),
        horizontalArrangement = Arrangement.Start,
    ) {
        DashboardShelf.RECOMMENDED_VIDEOS.TabButton(
            currentShelf,
            onShelfSelected
        )
        recentlyPlayed?.let {
            if (it.isNotEmpty()) {
                Spacer(modifier = Modifier.padding(horizontal = 8.dp))
                DashboardShelf.CONTINUE_WATCHING.TabButton(
                    currentShelf,
                    onShelfSelected
                )
            }
        }
    }
}

@Composable
private fun BackgroundImage(alpha: Float) {
    Box(modifier = Modifier.fillMaxWidth()) {
        Image(
            painter = painterResource(id = R.drawable.dashboard_background),
            contentScale = ContentScale.FillBounds,
            contentDescription = null,
            alpha = alpha,
            modifier = Modifier
                .fillMaxWidth()
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .background(
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            Color.Transparent,
                            MaterialTheme.colorScheme.background
                        ),
                        startY = 0f,
                        endY = Float.POSITIVE_INFINITY
                    )
                )
                .height(75.dp)
        )
    }
}

/**
 * Instead of changing the actual status bar color, we apply the color change to this composable.
 * It uses the status bar insets provided by ScaffoldDefaults, so it has the same height as the system status bar
 * */
@Composable
private fun StatusBarBackground(alpha: Float) {
    Box(
        modifier = Modifier
            .background(
                MaterialTheme.colorScheme.background.copy(
                    alpha = alpha
                )
            )
            .fillMaxWidth()
            .height(
                ScaffoldDefaults.contentWindowInsets
                    .asPaddingValues()
                    .calculateTopPadding()
            )
    )
}

@Composable
private fun TopBar(viewModel: DashboardScreenModel, alpha: Float) {
    val navController = LocalAuthNavController.current
    val paywallProvider = LocalPaywallProviderModel.current
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier
            .fillMaxWidth()
            .background(
                MaterialTheme.colorScheme.background.copy(
                    alpha = alpha
                )
            )
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier.padding(start = 10.dp)
        ) {
            Image(
                painter = painterResource(id = R.drawable.gd_logo),
                contentDescription = null,
                modifier = Modifier.size(28.dp)
            )
            Spacer(modifier = Modifier.padding(horizontal = 4.dp))
            Greeting(viewModel)
        }

        Row {
            IconButton(onClick = {
                paywallProvider.showPaywallForLockedContent(
                    entitlements = listOf(Entitlement.MASTERY),
                    placement = OfferPlacement.MASTERY,
                    validEntitlementsClickHandler = {
                        navController.handleNavigation(Screen.BrendonAIWebView.route)
                    },
                    onComplete = { hasPurchased ->
                        if (hasPurchased) {
                            navController.handleNavigation(Screen.BrendonAIWebView.route)
                        }
                    }
                )
            }) {
                Image(
                    painter = painterResource(R.drawable.brendon_ai),
                    contentDescription = "BrendonAI",
                    modifier = Modifier.size(28.dp)
                )
            }
            CastButton()
        }
    }
}

@Composable
private fun Greeting(viewModel: DashboardScreenModel) {
    val state by viewModel.state.collectAsState()
    val timeOfDay = LocalTime.now().timeOfDay()
    val profileState = (state as? DashboardState.Data)?.profileState

    when (profileState) {
        is ProfileState.Initial.Loading -> {
            SkeletonView(
                color = Color.Gray.copy(alpha = 0.4f),
                modifier = Modifier
                    .width(150.dp)
                    .height(20.dp)
            )
        }

        else -> {
            val displayName = if (
                profileState is ProfileState.Data &&
                profileState.profile != null &&
                profileState.profile.displayName.isNullOrBlank().not()
            ) profileState.profile.displayName.split(" ")[0] else stringResource(R.string.striver)

            val greeting = when (timeOfDay) {
                TimeOfDay.MORNING -> "${stringResource(R.string.good_morning)}, $displayName!"
                TimeOfDay.AFTERNOON -> "${stringResource(R.string.good_afternoon)}, $displayName!"
                else -> "${stringResource(R.string.good_evening)}, $displayName!"
            }

            Text(
                text = greeting,
                color = Neutral800,
                style = typography(TextVariant.BodySmall)
            )
        }
    }
}

fun dashboardParentId(growthLoopStepId: String): String {
    return "dashboard#${Date().formattedAsYYYYMMDD()}#${growthLoopStepId}"
}
