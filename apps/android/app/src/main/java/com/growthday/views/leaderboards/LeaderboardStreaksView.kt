package com.growthday.views.leaderboards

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import com.braze.models.cards.ImageOnlyCard
import com.growthday.R
import com.growthday.enums.LeaderboardType
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.Leaderboards
import com.growthday.models.state.StreakState
import com.growthday.screens.LocalLeaderboardViewModelProvider
import com.growthday.styles.TextVariant
import com.growthday.styles.typography
import com.growthday.views.dashboard.ActiveStreakCounter

@Composable
fun LeaderboardStreaksView() {
    val viewModel = LocalLeaderboardViewModelProvider.current
    val state by viewModel.state.collectAsState()
    val streakState = (state as? LeaderboardState.Data)?.streakState
    val leaderboardState = (state as? LeaderboardState.Data)?.leaderboards
    val streakLeaderboard = (leaderboardState as? Leaderboards.Data)?.streaksLeaderboard
    val incentiveCard = (state as? LeaderboardState.Data)?.incentiveCard

    Box(modifier = Modifier.fillMaxSize()) {
        LazyColumn(
            horizontalAlignment = Alignment.Start,
            verticalArrangement = Arrangement.Top,
            modifier = Modifier.align(Alignment.TopCenter)
        ) {

            (streakState as? StreakState.Data)?.let {
                item {
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                    StreakCard(it.activeCount, it.highestMonthlyCount)
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                }
            }

            (incentiveCard as? ImageOnlyCard)?.let {
                item {
                    IncentiveCard(it)
                    Spacer(modifier = Modifier.padding(vertical = 14.dp))
                }
            }

            item {
                LeaderboardListHeader(
                    leaderboardType = LeaderboardType.STREAKS
                )
            }

            streakLeaderboard?.let {
                leaderboardItems(
                    state = it,
                    leaderboardType = LeaderboardType.STREAKS,
                    fetchMoreItems = {
                        viewModel.loadMoreStreaksLeaderboards()
                    }
                ) { rank, leaderboard, score, backgroundColor ->
                    LeaderboardListItem(
                        rank = rank,
                        name = leaderboard.profile!!.displayName,
                        score = score,
                        backgroundColor = backgroundColor
                    )
                }
            }
        }
    }
}

@Composable
private fun StreakCard(
    activeCount: Int,
    highestCount: Int
) {
    val count = if (activeCount > highestCount) {
        activeCount
    } else {
        highestCount
    }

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
                activeCount = count,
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
            // Image from Braze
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

            // Incentive details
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
