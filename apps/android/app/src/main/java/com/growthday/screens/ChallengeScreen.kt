package com.growthday.screens

import ToolBar
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.growthday.R
import com.growthday.models.Challenge
import com.growthday.models.ChallengeStatsIndicator
import com.growthday.models.ChallengeViewModel
import com.growthday.models.ChallengeViewModel.ChallengeTab
import com.growthday.models.state.ChallengeUiState
import com.growthday.navigation.LocalAuthNavController
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.Click
import com.growthday.services.analytics.ElementType
import com.growthday.services.api.FetchStatus
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.HtmlTextComponent
import com.growthday.utils.Identifiers
import com.growthday.utils.ShareUrls
import com.growthday.views.ShareButton

@Composable
fun ChallengeScreen(
    challengeId: String,
    viewModel: ChallengeViewModel = viewModel(),
) {
    val uiState by viewModel.uiState.collectAsState()
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(Unit) {
        viewModel.loadChallenge(challengeId)
    }

    Scaffold(
        topBar = {
            ToolBar(
                title = uiState.challenge?.title ?: stringResource(R.string.challenge_label),
                onBackClick = { authNavController.navigateUp() },
                actions = {
                    ShareButton(
                        url = uiState.challenge?.getShareUrl() ?: ShareUrls.CHALLENGE,
                        title = uiState.challenge?.title ?: Identifiers.Screens.Challenge.title,
                        onClick = {
                            AnalyticsService.track(
                                Click(
                                    name = "Challenge Share",
                                    type = ElementType.BUTTON,
                                    elementId = Identifiers.Screens.Challenge.shareButton,
                                )
                            )
                        }
                    )
                },
                isVisible = true
            )
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            when (uiState.status) {
                FetchStatus.LOADING_DATA -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }

                FetchStatus.SUCCESS -> {
                    Column {
                        TabRow(
                            selectedTabIndex = uiState.selectedTab.ordinal,
                            modifier = Modifier.fillMaxWidth(),
                            containerColor = Color.Transparent,
                            contentColor = MaterialTheme.colorScheme.onBackground
                        ) {
                            Tab(
                                selected = uiState.selectedTab == ChallengeTab.INTRODUCTION,
                                onClick = { viewModel.selectTab(ChallengeTab.INTRODUCTION) },
                                text = { Text("Introduction") },
                                selectedContentColor = LocalContentColor.current,
                                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f)
                            )
                            Tab(
                                selected = uiState.selectedTab == ChallengeTab.TASKS,
                                onClick = { viewModel.selectTab(ChallengeTab.TASKS) },
                                text = { Text("Tasks") },
                                selectedContentColor = LocalContentColor.current,
                                unselectedContentColor = LocalContentColor.current.copy(alpha = 0.60f)
                            )
                        }

                        when (uiState.selectedTab) {
                            ChallengeTab.INTRODUCTION -> IntroductionTabContent(uiState, viewModel)
                            ChallengeTab.TASKS -> TasksTabContent(uiState)
                        }
                    }
                }

                else -> {
                    Box(
                        modifier = Modifier.fillMaxSize(),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = stringResource(R.string.something_went_wrong),
                            color = MaterialTheme.colorScheme.error
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun TasksTabContent(uiState: ChallengeUiState) {
    // TODO - Next task
}

@Composable
private fun IntroductionTabContent(uiState: ChallengeUiState, viewModel: ChallengeViewModel) {
    val challenge = uiState.challenge
    val challengeProgress = uiState.challengeProgress

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier
                .padding(16.dp)
                .fillMaxSize()
        ) {
            item {
                if (challengeProgress == null) {
                    Button(
                        onClick = { viewModel.joinChallenge() },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(text = "Join Challenge")
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                HtmlTextComponent(html = challenge?.description.orEmpty())

                challenge?.let {
                    Row(
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        ChallengeStatsIndicator(
                            days = it.days.size,
                            joinCount = uiState.joinCount,
                            lightColors = false
                        )
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                }

                challengeProgress?.let {
                    uiState.challenge?.days?.let { days ->
                        ProgressWithCoins(it, days.size)
                        Spacer(modifier = Modifier.height(16.dp))
                    }
                }
            }

            item {
                ChallengeDaysList(challenge, challengeProgress)
            }

            item {
                Spacer(modifier = Modifier.height(120.dp))
            }
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .background(MaterialTheme.colorScheme.surfaceContainerLow)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                ActionButton(
                    icon = painterResource(id = R.drawable.ic_comments),
                    text = "Comments"
                ) {
                    // TODO: Action when comments button is clicked
                }
                ActionButton(
                    icon = painterResource(id = R.drawable.ic_edit_alpha),
                    text = "Notes"
                ) {
                    // TODO: Action when notes button is clicked
                }
            }
        }
    }
}

@Composable
private fun ProgressWithCoins(challengeProgress: ChallengeProgress, days: Int) {
    val progress = challengeProgress.coinsEarned / days.toFloat()

    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.fillMaxWidth()
    ) {
        LinearProgressIndicator(
            progress = { progress },
            modifier = Modifier
                .weight(1f)
                .height(8.dp)
                .clip(RoundedCornerShape(2.dp)),
            color = Color(0xFFFF9800),
        )

        Spacer(modifier = Modifier.width(8.dp))

        Icon(
            painter = painterResource(R.drawable.ic_coin),
            contentDescription = null,
            tint = Color.Unspecified,
            modifier = Modifier.size(14.dp)
        )

        Spacer(modifier = Modifier.width(4.dp))

        Text(
            text = "${challengeProgress.coinsEarned}/$days coins",
            style = typography(textVariant = TextVariant.SubHeading2)
        )
    }
}

@Composable
private fun ChallengeDaysList(challenge: Challenge?, challengeProgress: ChallengeProgress?) {
    challenge?.days
        ?.sortedBy { it.order }
        ?.forEach { day ->
            val dayProgress = challengeProgress?.children?.firstOrNull { it.entityId == day.slugId }
            val totalTasks = day.tasks.size
            val completedTasks = dayProgress?.children?.count { it.completeTime != null } ?: 0

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 8.dp)
                    .clickable {
                        // TODO - Open day
                    },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = day.title.orEmpty(),
                    style = typography(textVariant = TextVariant.ButtonSmall),
                    modifier = Modifier
                        .weight(1f)
                        .padding(end = 8.dp),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "$completedTasks of $totalTasks",
                        style = typography(textVariant = TextVariant.SubHeading2),
                    )

                    Spacer(modifier = Modifier.width(8.dp))

                    Icon(
                        imageVector = Icons.Default.ChevronRight,
                        contentDescription = "Go to day details",
                        modifier = Modifier.size(24.dp),
                        tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                    )
                }
            }

            HorizontalDivider(
                thickness = 1.dp,
                color = MaterialTheme.colorScheme.surfaceVariant
            )
        }
}

@Composable
private fun ActionButton(
    icon: Painter,
    text: String,
    onClick: () -> Unit,
) {
    Column(
        modifier = Modifier
            .width(100.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .clickable(onClick = onClick),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                painter = icon,
                contentDescription = null,
                modifier = Modifier.size(28.dp),
                tint = MaterialTheme.colorScheme.tertiary
            )
        }

        Text(
            text = text,
            style = typography(textVariant = TextVariant.BodySmall),
            color = MaterialTheme.colorScheme.tertiary,
            modifier = Modifier.padding(top = 8.dp)
        )
    }
}
