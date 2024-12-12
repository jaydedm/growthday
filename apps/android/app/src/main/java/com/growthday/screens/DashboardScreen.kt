package com.growthday.screens

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.Image
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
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
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.LockInPortraitMode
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
import com.growthday.views.player.MediaPlayerUIState
import kotlinx.coroutines.launch
import java.time.LocalTime
import java.util.Date

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    viewModel: DashboardScreenModel,
    cardScrollTarget: String? = null,
    navigateToLeaderboard: () -> Unit = {}
) {
    val state by viewModel.state.collectAsState()
    val scope = rememberCoroutineScope()
    val scrollState = rememberScrollState()
    val growthLoopState = (state as? DashboardState.Data)?.growthLoopState as? GrowthLoopState.Data
    val streakState = (state as? DashboardState.Data)?.streakState as? StreakState.Data
    var activeGrowthLoopStep by remember { mutableStateOf<GrowthLoopStep?>(null) }
    var isShowingCompletionModal by remember { mutableStateOf(false) }
    var currentShelf by remember { mutableStateOf(DashboardShelf.RECOMMENDED_VIDEOS) }
    val mediaPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(0.dp)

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

    LockInPortraitMode()

    val uiState = remember(scrollState.value, scrollState.maxValue, currentShelf) {
        DashboardUIState(
            // As user scrolls down, increase top bar opacity; decrease when scolling up
            topBarAlpha = if (scrollState.maxValue == 0) 0f
            else scrollState.value.toFloat() / scrollState.maxValue.toFloat(),

            // As user scrolls down, decrease background image opacity; increase when scolling up
            backgroundImageAlpha = if (scrollState.maxValue == 0) 1f
            else (scrollState.maxValue.toFloat() - scrollState.value.toFloat()) / scrollState.maxValue.toFloat(),

            currentShelf = currentShelf
        )
    }

    Box {
        BackgroundImage(alpha = uiState.backgroundImageAlpha)
        Column {
            StatusBarBackground(alpha = uiState.topBarAlpha)
            DashboardScaffold(
                mediaPlayerHeight = mediaPlayerContainerHeight,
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
                    scrollState = scrollState,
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
    }
}

@Composable
private fun Content(
    state: DashboardState,
    uiState: DashboardUIState,
    scrollState: ScrollState,
    onGrowthLoopStepSelected: (GrowthLoopStep) -> Unit,
    onShelfSelected: (DashboardShelf) -> Unit,
    modifier: Modifier,
    navigateToLeaderboard: () -> Unit = {},
    cardScrollTarget: String? = null
) {
    Column(
        verticalArrangement = Arrangement.spacedBy(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier.verticalScroll(scrollState)
    ) {
        Spacer(modifier = Modifier.padding(top = 2.dp))

        when (state) {
            is DashboardState.Data -> {

                ShelfTabButtons(
                    currentShelf = uiState.currentShelf,
                    onShelfSelected = onShelfSelected,
                    recentlyPlayed = state.recentlyPlayed
                )

                uiState.currentShelf.View(state.recentlyPlayed)

                ActiveStreakIndicator(state.streakState)

                Cards(
                    cardState = state.dashboardCardState,
                    growthLoopState = state.growthLoopState,
                    onGrowthLoopStepSelected = onGrowthLoopStepSelected,
                    cardScrollTarget = cardScrollTarget
                )

                when (state.streakState) {
                    is StreakState.Data -> {
                        LeaderboardCard(
                            streakState = state.streakState,
                            onClick = {
                                navigateToLeaderboard()
                            }
                        )
                    }

                    else -> {}
                }
            }

            else -> {}
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Cards(
    cardState: DashboardCardState?,
    growthLoopState: GrowthLoopState?,
    onGrowthLoopStepSelected: (GrowthLoopStep) -> Unit,
    cardScrollTarget: String? = null
) {

    when (cardState) {
        is DashboardCardState.Data -> {

            DailyFireCard(
                cardState = cardState.dailyFireState,
                growthLoopState = growthLoopState,
                isScrollTarget = cardScrollTarget == "daily-fire",
            )

            MindsetCard(
                cardState = cardState.mindsetCardState,
                growthLoopState = growthLoopState,
                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                isScrollTarget = cardScrollTarget == "morning-mindset"
            )

            ChecklistCard(
                cardState = cardState.checklistCardState,
                growthLoopState = growthLoopState,
                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                isScrollTarget = cardScrollTarget == "checklist"
            )

            FeaturedVideoCard(
                cardState = cardState.featuredVideo,
                growthLoopState = growthLoopState,
                isScrollTarget = cardScrollTarget == "featured-video"
            )

            EveningReviewCard(
                cardState = cardState.eveningReviewCardState,
                growthLoopState = growthLoopState,
                onSetGrowthLoopStep = onGrowthLoopStepSelected,
                isScrollTarget = cardScrollTarget == "evening-reflection"
            )
        }

        else -> {}
    }
}

@Composable
private fun DashboardScaffold(
    mediaPlayerHeight: Dp,
    topBar: @Composable () -> Unit,
    content: @Composable (PaddingValues) -> Unit
) {
    Scaffold(
        containerColor = Color.Transparent,
        topBar = topBar,
        modifier = Modifier
            .fillMaxSize()
            .padding(bottom = mediaPlayerHeight)
    ) { padding ->
        content(padding)
    }
}

@Composable
private fun ShelfTabButtons(
    currentShelf: DashboardShelf,
    onShelfSelected: (DashboardShelf) -> Unit,
    recentlyPlayed: List<RecentlyPlayed>?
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
            ) profileState.profile.displayName else stringResource(R.string.striver)

            val greeting = when (timeOfDay) {
                TimeOfDay.MORNING -> "${stringResource(R.string.good_morning)}, $displayName!"
                TimeOfDay.AFTERNOON -> "${stringResource(R.string.good_afternoon)}, $displayName!"
                else -> "${stringResource(R.string.good_evening)}, $displayName!"
            }

            Text(text = greeting, color = Color.Gray, style = typography(TextVariant.BodySmall))
        }
    }
}

fun dashboardParentId(growthLoopStepId: String): String {
    return "dashboard#${Date().formattedAsYYYYMMDD()}#${growthLoopStepId}"
}
