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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import coil.compose.SubcomposeAsyncImage
import com.growthday.R
import com.growthday.models.ChallengeStatsIndicator
import com.growthday.models.ChallengeTab
import com.growthday.models.ChallengeUiModel
import com.growthday.models.ViewAllChallengesViewModel
import com.growthday.navigation.LocalAuthNavController
import com.growthday.navigation.Screen
import com.growthday.services.api.FetchStatus
import com.growthday.styles.DayBreak
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.utils.Formatters.toDayMonthYear

@Composable
fun ViewAllChallenges(viewModel: ViewAllChallengesViewModel = viewModel()) {
    val uiState by viewModel.uiState.collectAsState()
    val authNavController = LocalAuthNavController.current

    LaunchedEffect(Unit) {
        viewModel.loadChallenges()
    }

    Scaffold(
        topBar = {
            Box(modifier = Modifier.background(MaterialTheme.colorScheme.onPrimary)) {
                ToolBar(
                    title = stringResource(R.string.challenge_label),
                    onBackClick = { authNavController.popBackStack() },
                    isVisible = true
                )
            }
        },
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.surfaceVariant)
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 24.dp)
                ) {
                    Text(
                        text = stringResource(R.string.challenge_message),
                        style = typography(textVariant = TextVariant.Heading2),
                        color = MaterialTheme.colorScheme.surfaceDim,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = stringResource(R.string.challenge_sub_message),
                        style = typography(textVariant = TextVariant.BodySmall),
                        color = MaterialTheme.colorScheme.tertiary,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                Spacer(modifier = Modifier.height(24.dp))

                TabRow(
                    selectedTabIndex = uiState.selectedTab.ordinal,
                    containerColor = Color.Transparent,
                    contentColor = Color.Transparent,
                    indicator = {},
                    divider = {},
                    modifier = Modifier.height(46.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.Start
                    ) {
                        CustomTab(
                            text = stringResource(R.string.active_label),
                            isSelected = uiState.selectedTab == ChallengeTab.ACTIVE,
                            onClick = { viewModel.onTabSelected(ChallengeTab.ACTIVE) },
                            selectedColor = MaterialTheme.colorScheme.surfaceVariant,
                            unselectedColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.9f)
                        )
                        CustomTab(
                            text = stringResource(R.string.completed_label),
                            isSelected = uiState.selectedTab == ChallengeTab.COMPLETED,
                            onClick = { viewModel.onTabSelected(ChallengeTab.COMPLETED) },
                            selectedColor = MaterialTheme.colorScheme.surfaceVariant,
                            unselectedColor = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.9f)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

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
                        when (uiState.selectedTab) {
                            ChallengeTab.ACTIVE -> ActiveChallengesList(uiState.activeChallenges) {
                                authNavController.navigate("${Screen.Challenge.route}/$it")
                            }
                            ChallengeTab.COMPLETED -> CompletedChallengesList(uiState.completedChallenges) {
                                authNavController.navigate("${Screen.Challenge.route}/$it")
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
}

@Composable
private fun CustomTab(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit,
    selectedColor: Color,
    unselectedColor: Color,
) {
    Box(
        modifier = Modifier
            .width(130.dp)
            .height(50.dp)
            .background(
                color = if (isSelected) unselectedColor else Color.Transparent,
                shape = RoundedCornerShape(8.dp)
            )
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = typography(textVariant = TextVariant.SubHeading2),
            color = if (isSelected) selectedColor else unselectedColor
        )
    }
}

@Composable
private fun ActiveChallengesList(
    challenges: List<ChallengeUiModel>,
    navigateToChallenge: (String) -> Unit,
) {
    LazyColumn {
        items(challenges) { challengeUiModel ->
            if (challengeUiModel.isStarted) {
                StartedChallengeCard(challengeUiModel, navigateToChallenge)
            } else {
                NotStartedChallengeCard(challengeUiModel, navigateToChallenge)
            }
            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

@Composable
private fun CompletedChallengesList(
    challenges: List<ChallengeUiModel>,
    navigateToChallenge: (String) -> Unit,
) {
    if (challenges.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = stringResource(R.string.no_completed_challenges_title),
                    color = MaterialTheme.colorScheme.surfaceDim,
                    style = typography(textVariant = TextVariant.Heading2),
                    textAlign = TextAlign.Center
                )
                Text(
                    text = stringResource(R.string.no_completed_challenges_message),
                    color = MaterialTheme.colorScheme.tertiary,
                    style = typography(textVariant = TextVariant.BodySmall),
                    textAlign = TextAlign.Center,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
        }
    } else {
        LazyColumn {
            items(challenges) { challengeUiModel ->
                CompletedChallengeCard(
                    handleClick = navigateToChallenge,
                    imageUrl = challengeUiModel.imageUrl,
                    contentDescription = challengeUiModel.challenge?.description.orEmpty(),
                    challengeUiModel = challengeUiModel
                )
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}


@Composable
private fun NotStartedChallengeCard(
    challengeUiModel: ChallengeUiModel,
    handleClick: (String) -> Unit,
) {
    val context = LocalContext.current
    Box(
        contentAlignment = Alignment.BottomStart,
        modifier = Modifier
            .clickable {
                handleClick(challengeUiModel.challenge?.id.orEmpty())
            }
    ) {
        SubcomposeAsyncImage(
            model = challengeUiModel.imageUrl,
            contentDescription = challengeUiModel.challenge?.description,
            modifier = Modifier
                .height(180.dp)
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp)),
            contentScale = ContentScale.Crop
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.7f),
                    shape = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
                )
                .padding(vertical = 8.dp, horizontal = 12.dp),
            horizontalArrangement = Arrangement.Start,
            verticalAlignment = Alignment.CenterVertically
        ) {
            challengeUiModel.challenge?.hasLockedMessage(context)?.let {
                LockedComponent(
                    message = it,
                    days = challengeUiModel.days,
                    joinCount = challengeUiModel.joinCount
                )
            } ?: run {
                ChallengeStatsIndicator(
                    days = challengeUiModel.days,
                    joinCount = challengeUiModel.joinCount
                )
            }
        }
    }
}

@Composable
private fun StartedChallengeCard(
    challengeUiModel: ChallengeUiModel,
    handleClick: (String) -> Unit,
) {
    val context = LocalContext.current
    val progress = if (challengeUiModel.totalTasks > 0) {
        challengeUiModel.completedTasksCount / challengeUiModel.totalTasks.toFloat()
    } else {
        0f
    }

    val totalCoinsEarned = challengeUiModel.inProgressChallenge?.children?.sumOf { dayProgress ->
        dayProgress?.coinsEarned ?: 0
    } ?: 0

    Box(
        contentAlignment = Alignment.BottomStart,
        modifier = Modifier
            .clickable {
                handleClick(challengeUiModel.challenge?.id.orEmpty())
            }
    ) {
        SubcomposeAsyncImage(
            model = challengeUiModel.imageUrl,
            contentDescription = challengeUiModel.challenge?.description,
            modifier = Modifier
                .height(180.dp)
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp)),
            contentScale = ContentScale.Crop
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.7f),
                    shape = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
                )
                .padding(vertical = 8.dp, horizontal = 12.dp),
            horizontalArrangement = Arrangement.Start,
            verticalAlignment = Alignment.CenterVertically
        ) {
            challengeUiModel.challenge?.hasLockedMessage(context)?.let {
                LockedComponent(
                    message = it,
                    days = challengeUiModel.days,
                    joinCount = challengeUiModel.joinCount
                )
            } ?: run {
                Column {
                    Row {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.CheckCircle,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.surfaceContainerLowest,
                                modifier = Modifier.size(20.dp)
                            )
                            Text(
                                text = "${challengeUiModel.completedTasksCount}/${challengeUiModel.totalTasks} tasks",
                                color = MaterialTheme.colorScheme.surfaceContainerLowest,
                                style = typography(textVariant = TextVariant.BodySmall)
                            )
                        }

                        Spacer(modifier = Modifier.width(12.dp))

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Icon(
                                painterResource(R.drawable.ic_coin),
                                contentDescription = null,
                                tint = Color.Unspecified,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = "$totalCoinsEarned coins",
                                color = MaterialTheme.colorScheme.surfaceContainerLowest,
                                style = typography(textVariant = TextVariant.BodySmall),
                                modifier = Modifier.padding(start = 2.dp)
                            )
                        }
                    }
                    LinearProgressIndicator(
                        progress = { progress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 6.dp)
                            .height(4.dp)
                            .clip(RoundedCornerShape(2.dp)),
                        color = DayBreak,
                    )
                }
            }
        }
    }
}

@Composable
private fun LockedComponent(message: String, days: Int, joinCount: Int?) {
    Column {
        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            ChallengeStatsIndicator(
                days = days,
                joinCount = joinCount
            )
        }
        Row(
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 4.dp)
        ) {
            Icon(
                imageVector = Icons.Outlined.Lock,
                tint = DayBreak,
                contentDescription = null,
                modifier = Modifier.size(12.dp)
            )
            Text(
                text = message,
                color = DayBreak,
                modifier = Modifier.padding(start = 4.dp),
                style = typography(textVariant = TextVariant.BodySmall)
            )
        }
    }
}

@Composable
private fun CompletedChallengeCard(
    handleClick: (String) -> Unit,
    imageUrl: String,
    contentDescription: String,
    challengeUiModel: ChallengeUiModel,
) {
    Box(
        contentAlignment = Alignment.BottomStart,
        modifier = Modifier
            .clickable {
                handleClick(challengeUiModel.challenge?.id.orEmpty())
            }
    ) {
        SubcomposeAsyncImage(
            model = imageUrl,
            contentDescription = contentDescription,
            modifier = Modifier
                .height(180.dp)
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp)),
            contentScale = ContentScale.Crop
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    color = MaterialTheme.colorScheme.onBackground.copy(alpha = 0.7f),
                    shape = RoundedCornerShape(bottomStart = 12.dp, bottomEnd = 12.dp)
                )
                .padding(vertical = 8.dp, horizontal = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {

            val totalCoinsEarned = challengeUiModel.inProgressChallenge?.children?.sumOf { dayProgress ->
                dayProgress?.coinsEarned ?: 0
            } ?: 0

            Column {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        painterResource(R.drawable.ic_coin),
                        contentDescription = null,
                        tint = Color.Unspecified,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "$totalCoinsEarned/${challengeUiModel.days} coins",
                        color = MaterialTheme.colorScheme.surfaceContainerLowest,
                        style = typography(textVariant = TextVariant.BodySmall),
                        modifier = Modifier.padding(start = 2.dp)
                    )

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.AccessTime,
                            contentDescription = null,
                            tint = DayBreak,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = "Completed ${challengeUiModel.inProgressChallenge?.completeTime.toDayMonthYear()}",
                            color = MaterialTheme.colorScheme.surfaceContainerLowest,
                            style = typography(textVariant = TextVariant.BodySmall)
                        )
                    }
                }
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    LinearProgressIndicator(
                        progress = { 100f },
                        modifier = Modifier
                            .padding(top = 6.dp)
                            .height(4.dp)
                            .clip(RoundedCornerShape(2.dp)),
                        color = Color(0xFF91E72D),
                    )

                    Spacer(modifier = Modifier.weight(1f))

                    Text(
                        text = "${challengeUiModel.completedTasksCount}/${challengeUiModel.totalTasks}",
                        color = MaterialTheme.colorScheme.surfaceContainerLowest,
                        style = typography(textVariant = TextVariant.BodySmall)
                    )
                }
            }
        }
    }
}
