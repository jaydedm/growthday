package com.growthday.views.leaderboards

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.braze.models.cards.ImageOnlyCard
import com.growthday.R
import com.growthday.models.state.StreakState
import com.growthday.models.state.SyncLeaderboardsState
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.dashboard.ActiveStreakCounter
import kotlinx.coroutines.launch

@Composable
fun LeaderboardListView(
    leaderboardState: SyncLeaderboardsState,
    incentiveCard: ImageOnlyCard? = null,
    streakState: StreakState? = null,
    isMonthSelectable: Boolean = false,
    fetchMoreItems: () -> Unit
) {
    val scope = rememberCoroutineScope()

    Box(
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            horizontalAlignment = Alignment.Start,
            verticalArrangement = Arrangement.Top,
            modifier = Modifier.align(Alignment.TopCenter)
        ) {

            (streakState as? StreakState.Data)?.let {
                item {
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                    StreakCard(it.activeCount)
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                }
            }

            incentiveCard?.let {
                item {
                    IncentiveCard(it)
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                }
            }

            item {
                LeaderboardListHeader(isMonthSelectable)
            }

            when (leaderboardState) {
                is SyncLeaderboardsState.Data -> {
                    val leaderboards = leaderboardState.items
                    itemsIndexed(
                        items = leaderboards.filter { !(it.profile?.displayName).isNullOrBlank() },
                        key = { _, leaderboard -> leaderboard.owner }
                    ) { index, leaderboard ->
                        val backgroundColor = if (index < 10)
                            MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)
                        else
                            MaterialTheme.colorScheme.surfaceVariant
                        LeaderboardListItem(
                            rank = index + 1,
                            name = leaderboard.profile!!.displayName,
                            score = leaderboard.highestStreakCount,
                            backgroundColor = backgroundColor
                        ).apply {
                            if (index == leaderboards.size - 2) {
                                scope.launch {
                                    fetchMoreItems
                                }
                            }
                        }
                    }
                }

                is SyncLeaderboardsState.Loading -> {
                    item {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .height(500.dp)
                                .fillMaxWidth()
                        ) {
                            CircularProgressIndicator()
                        }
                    }
                }

                is SyncLeaderboardsState.Error -> {
                }
            }
        }
    }
}

@Composable
private fun LeaderboardListHeader(
    isMonthSelectable: Boolean
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = RowStyles.horizontalPadding)
                .background(color = MaterialTheme.colorScheme.surfaceVariant)
                .height(RowStyles.itemHeight)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                Text(
                    text = "#",
                    style = typography(TextVariant.Body),
                )
                Spacer(
                    modifier = Modifier
                        .padding(
                            horizontal = RowStyles.rankAndNameSpacing
                        )
                )
                Text(
                    text = stringResource(R.string.name_label),
                    style = typography(TextVariant.Body),
                )
            }

            if (isMonthSelectable) {
                LeaderboardMonthPicker()
            } else {
                Text(stringResource(R.string.this_month))
            }
        }
        HorizontalDivider()
    }
}

@Composable
private fun LeaderboardListItem(
    rank: Int,
    name: String,
    score: Int,
    backgroundColor: Color
) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(color = backgroundColor)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .height(RowStyles.itemHeight)
                .padding(horizontal = RowStyles.horizontalPadding)
                .fillMaxWidth()
        ) {
            Row {
                Text(
                    text = rank.toString(),
                    style = typography(TextVariant.Body),
                )
                Spacer(
                    modifier = Modifier
                        .padding(
                            horizontal = RowStyles.rankAndNameSpacing
                        )
                )
                Text(
                    text = name,
                    style = typography(TextVariant.Body),
                )
            }
            Text(
                text = score.toString(),
                style = typography(TextVariant.Body),
            )
        }
    }
}


@Composable
private fun StreakCard(
    streakCount: Int,
) {
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 8.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp)
        ) {
            Text(
                text = stringResource(R.string.highest_streak_this_month),
                style = typography(TextVariant.Heading4)
            )
            ActiveStreakCounter(
                activeCount = streakCount,
                countTextVariant = TextVariant.Heading3,
                modifier = Modifier
                    .height(50.dp)
                    .width(30.dp)
            )
        }
    }
}

@Composable
private fun IncentiveCard(
    cardData: ImageOnlyCard
) {
    val imageUrl = cardData.imageUrl
    Surface(
        color = MaterialTheme.colorScheme.background,
        shadowElevation = 8.dp,
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp)
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceEvenly,
            modifier = Modifier.padding(vertical = 8.dp, horizontal = 10.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
            ) {
                SubcomposeAsyncImage(
                    model = imageUrl,
                    error = { /* TODO */ },
                    success = {
                        SubcomposeAsyncImageContent(
                            modifier = Modifier
                                .height(130.dp)
                        )
                    },
                    contentDescription = null
                )
            }
            Spacer(modifier = Modifier.padding(10.dp))
            Column {
                Row {
                    Text(
                        text = stringResource(R.string.this_months_incentive),
                        style = typography(TextVariant.Heading5)
                    )
                }
                Spacer(modifier = Modifier.padding(4.dp))
                Row {
                    Text(
                        text = stringResource(R.string.incentive_card_details),
                        style = typography(TextVariant.BodySmall)
                    )
                }
            }
        }
    }
}

private object RowStyles {
    val horizontalPadding = 16.dp
    val rankAndNameSpacing = 16.dp
    val itemHeight = 50.dp
}
