package com.growthday.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScaffoldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.amplifyframework.datastore.generated.model.RecentlyPlayed
import com.growthday.R
import com.growthday.extensions.TimeOfDay
import com.growthday.extensions.timeOfDay
import com.growthday.models.DashboardScreenModel
import com.growthday.models.state.DashboardCardItemState
import com.growthday.models.state.DashboardCardState
import com.growthday.models.state.DashboardState
import com.growthday.models.state.ProfileState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.navigation.handleNavigation
import com.growthday.styles.TextVariant
import com.growthday.styles.fontFamily
import com.growthday.styles.typography
import com.growthday.views.CastButton
import com.growthday.views.SkeletonView
import com.growthday.views.dashboard.DashboardCard
import com.growthday.views.dashboard.FeaturedVideoCard
import com.growthday.views.dashboard.RecommendedShelf
import com.growthday.views.dashboard.StreakIndicator
import com.growthday.views.learn.RecentlyPlayedShelf
import com.growthday.views.modifiers.Button
import com.growthday.views.modifiers.ButtonType
import com.growthday.views.player.DailyFirePlayer
import com.growthday.views.player.MediaPlayerUIState
import java.time.LocalTime

@Composable
fun DashboardScreen(
    viewModel: DashboardScreenModel,
    startDailyFire: Boolean = false,
    startFeaturedVideo: Boolean = false
) {
    val navController = LocalAuthNavController.current
    val mediaPlayerContainerHeight by MediaPlayerUIState.playerContainerHeight.observeAsState(0.dp)
    val state by viewModel.state.collectAsState()
    val growthLoopState = (state as? DashboardState.Data)?.growthLoopState
    val cardState = (state as? DashboardState.Data)?.dashboardCardState
    val recentlyPlayed = (state as? DashboardState.Data)?.recentlyPlayed
    val currentShelf = remember { mutableStateOf(DashboardShelf.RECOMMENDED_VIDEOS) }
    val scrollState = rememberScrollState()

    val topBarAlpha =
        if (scrollState.maxValue == 0) 0f else
            (scrollState.value.toFloat() / scrollState.maxValue.toFloat())

    val backgroundImageAlpha =
        if (scrollState.maxValue == 0) 1f else
            ((scrollState.maxValue.toFloat() - scrollState.value.toFloat()) / scrollState.maxValue.toFloat())

    Box {
        BackgroundImage(backgroundImageAlpha)
        Column {
            StatusBarBackground(topBarAlpha)
            Scaffold(
                containerColor = Color.Transparent,
                topBar = { TopBar(viewModel, topBarAlpha) },
                modifier = Modifier
                    .fillMaxSize()
                    .padding(bottom = mediaPlayerContainerHeight)
            ) { innerPadding ->
                Column(
                    verticalArrangement = Arrangement.spacedBy(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .padding(top = innerPadding.calculateTopPadding())
                        .fillMaxHeight()
                        .verticalScroll(scrollState)
                ) {
                    Spacer(modifier = Modifier.padding(top = 2.dp))

                    ShelfTabButtons(
                        currentShelf = currentShelf,
                        recentlyPlayed = recentlyPlayed
                    )

                    currentShelf.value.View(recentlyPlayed)

                    // Daily Fire Card
                    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
                        val dailyFireState = (cardState as? DashboardCardState.Data)?.dailyFireState
                        when (dailyFireState) {
                            is DashboardCardItemState.Data -> {
                                dailyFireState.entity?.let {
                                    StreakIndicator(
                                        dots = 19,
                                        cardId = dailyFireState.id,
                                        growthLoopState = growthLoopState
                                    )
                                    Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                                    DailyFirePlayer(
                                        dailyFire = it,
                                        autoplay = startDailyFire
                                    )
                                }
                            }

                            is DashboardCardItemState.Loading -> {
                                SkeletonView(
                                    color = Color.Gray.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(200.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                            }

                            else -> {}
                        }
                    }

                    // Mindset Card
                    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
                        val mindsetCardState =
                            (cardState as? DashboardCardState.Data)?.mindsetCardState

                        when (mindsetCardState) {

                            is DashboardCardItemState.Data -> {
                                StreakIndicator(
                                    dots = 10,
                                    cardId = mindsetCardState.id,
                                    growthLoopState = growthLoopState
                                )
                                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                                DashboardCard(
                                    imageResId = R.drawable.journal,
                                    titleResId = R.string.todays_mindset,
                                    subtitleResId = R.string.fill_out_todays_prompt,
                                    onClick = { navController.navigate(Screen.JournalCreate.route) },
                                )
                            }

                            is DashboardCardItemState.Loading -> {
                                SkeletonView(
                                    color = Color.Gray.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(115.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                            }

                            else -> {}
                        }
                    }

                    // Checklist Card
                    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
                        val checklistCardState =
                            (cardState as? DashboardCardState.Data)?.checklistCardState
                        when (checklistCardState) {
                            is DashboardCardItemState.Data -> {
                                StreakIndicator(
                                    dots = 10,
                                    cardId = checklistCardState.id,
                                    growthLoopState = growthLoopState
                                )
                                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                                DashboardCard(
                                    imageResId = R.drawable.checklist,
                                    titleResId = R.string.create_your_checklist_for_today,
                                    subtitleResId = R.string.score_your_day_capture_gratitude,
                                    onClick = {}, // TODO
                                )
                            }

                            is DashboardCardItemState.Loading -> {
                                SkeletonView(
                                    color = Color.Gray.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(115.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                            }

                            else -> {}
                        }
                    }

                    // Featured Video Card
                    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
                        val featuredVideoState =
                            (cardState as? DashboardCardState.Data)?.featuredVideo
                        when (featuredVideoState) {
                            is DashboardCardItemState.Data -> {
                                featuredVideoState.entity?.let {
                                    StreakIndicator(
                                        dots = 10,
                                        cardId = featuredVideoState.id,
                                        growthLoopState = growthLoopState
                                    )
                                    Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                                    FeaturedVideoCard(
                                        featuredVideo = it,
                                        autoplay = startFeaturedVideo
                                    )
                                }
                            }

                            is DashboardCardItemState.Loading -> {
                                SkeletonView(
                                    color = Color.Gray.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(115.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                            }

                            else -> {}
                        }
                    }

                    // Evening Review Card
                    Row(modifier = Modifier.padding(horizontal = 16.dp)) {
                        val eveningReviewState =
                            (cardState as? DashboardCardState.Data)?.eveningReviewCardState
                        when (eveningReviewState) {
                            is DashboardCardItemState.Data -> {
                                StreakIndicator(
                                    dots = 10,
                                    cardId = eveningReviewState.id,
                                    growthLoopState = growthLoopState
                                )
                                Spacer(modifier = Modifier.padding(horizontal = 4.dp))
                                DashboardCard(
                                    imageResId = R.drawable.evening_journal,
                                    titleResId = R.string.evening_reflection,
                                    subtitleResId = R.string.score_your_day_capture_gratitude,
                                    onClick = {}, // TODO
                                )
                            }

                            is DashboardCardItemState.Loading -> {
                                SkeletonView(
                                    color = Color.Gray.copy(alpha = 0.4f),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(115.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                )
                            }

                            else -> {}
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ShelfTabButtons(
    currentShelf: MutableState<DashboardShelf>,
    recentlyPlayed: List<RecentlyPlayed>?
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp),
        horizontalArrangement = Arrangement.Start,
    ) {
        DashboardShelf.RECOMMENDED_VIDEOS.TabButton(currentShelf)
        recentlyPlayed?.let {
            if (it.isNotEmpty()) {
                Spacer(modifier = Modifier.padding(horizontal = 8.dp))
                DashboardShelf.CONTINUE_WATCHING.TabButton(currentShelf)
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
                navController.handleNavigation(Screen.BrendonAIWebView.route)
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
                profileState.profile.displayName.isNotEmpty()
            ) profileState.profile.displayName else "Striver"

            val greeting = when (timeOfDay) {
                TimeOfDay.MORNING -> "${stringResource(R.string.good_morning)}, $displayName!"
                TimeOfDay.AFTERNOON -> "${stringResource(R.string.good_afternoon)}, $displayName!"
                else -> "${stringResource(R.string.good_evening)}, $displayName!"
            }

            Text(text = greeting, color = Color.Gray, style = typography(TextVariant.BodySmall))
        }
    }
}

private enum class DashboardShelf {
    RECOMMENDED_VIDEOS,
    CONTINUE_WATCHING;

    @Composable
    fun View(recentlyPlayed: List<RecentlyPlayed>? = null) {
        when (this) {
            RECOMMENDED_VIDEOS -> {
                RecommendedShelf()
            }

            CONTINUE_WATCHING -> {
                recentlyPlayed?.let {
                    RecentlyPlayedShelf(
                        it,
                        modifier = Modifier
                            .padding(start = 16.dp)
                            .height(130.dp)
                    )
                }
            }
        }
    }

    @Composable
    fun TabButton(selectedShelfState: MutableState<DashboardShelf>) {
        val isSelected = selectedShelfState.value == this

        val label = when (this) {
            RECOMMENDED_VIDEOS -> stringResource(R.string.recommended_for_you)
            CONTINUE_WATCHING -> stringResource(R.string.continue_watching)
        }

        val containerColor =
            if (isSelected) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.background

        val contentColor =
            if (isSelected) Color.White else MaterialTheme.colorScheme.onSurface

        Button(
            modifier = Modifier
                .height(35.dp),
            type = ButtonType.Primary,
            shape = RoundedCornerShape(10.dp),
            colors = ButtonDefaults.buttonColors(
                containerColor = containerColor,
                contentColor = contentColor
            ),
            onClick = {
                selectedShelfState.value = this
            }
        ) {
            Text(
                text = label,
                overflow = TextOverflow.Visible,
                style = TextStyle(
                    fontSize = 11.sp,
                    fontWeight = FontWeight.ExtraBold,
                    fontFamily = fontFamily
                ),
                textAlign = TextAlign.Center,
                color = contentColor
            )
        }
    }
}
