package com.growthday.views.leaderboards

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.growthday.enums.LeaderboardType
import com.growthday.models.LeaderboardViewModel.Companion.LEADERBOARD_LIMIT
import com.growthday.models.SyncLeaderboard
import com.growthday.models.state.SyncLeaderboardsState

// Function to handle common leaderboard content
fun LazyListScope.leaderboardItems(
    state: SyncLeaderboardsState,
    fetchMoreItems: () -> Unit,
    leaderboardType: LeaderboardType,
    itemContent: @Composable (Int, SyncLeaderboard, Int, Color) -> Unit
) {

    fun getScore(leaderboard: SyncLeaderboard): Int {
        return when (leaderboardType) {
            LeaderboardType.STREAKS -> leaderboard.highestStreakCount
            LeaderboardType.COINS -> leaderboard.totalCoinsCount
            LeaderboardType.AMBASSADORS -> leaderboard.totalReferralsCount
            else -> leaderboard.highestStreakCount
        }
    }

    when (state) {
        is SyncLeaderboardsState.Data -> {
            val items = state.items

            itemsIndexed(
                items = items.filter { !(it.profile?.displayName).isNullOrBlank() },
                key = { _, item -> "${item.owner}_${item.month}" }
            ) { index, item ->
                val isTopTen = index < 10
                val score = getScore(item)
                val backgroundColor = if (isTopTen) {
                    MaterialTheme.colorScheme.primary.copy(alpha = 0.2f)
                } else {
                    MaterialTheme.colorScheme.surfaceVariant
                }

                itemContent(
                    index + 1,  // rank
                    item,
                    score,
                    backgroundColor
                )

                // Load more items when reaching the end
                if (index == items.size - 2 && items.size < LEADERBOARD_LIMIT) {
                    fetchMoreItems()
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
            item {
                LeaderboardResetMessage(leaderboardType)
            }
        }
    }
}
