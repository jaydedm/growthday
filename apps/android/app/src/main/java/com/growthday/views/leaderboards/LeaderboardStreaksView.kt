package com.growthday.views.leaderboards

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.braze.models.cards.ImageOnlyCard
import com.growthday.models.state.LeaderboardState
import com.growthday.models.state.Leaderboards
import com.growthday.models.state.StreakState
import com.growthday.screens.LocalLeaderboardViewModelProvider

@Composable
fun LeaderboardStreaksView() {
    val viewModel = LocalLeaderboardViewModelProvider.current
    val state by viewModel.state.collectAsState()
    val streakState = (state as? LeaderboardState.Data)?.streakState
    val leaderboardState = (state as? LeaderboardState.Data)?.leaderboards
    val incentiveCard = (state as? LeaderboardState.Data)?.incentiveCard

    (leaderboardState as? Leaderboards.Data)?.let {
        LeaderboardListView(
            leaderboardState = it.streaksLeaderboard,
            incentiveCard = (incentiveCard as? ImageOnlyCard),
            streakState = (streakState as? StreakState.Data),
            isMonthSelectable = true,
            fetchMoreItems = {
                viewModel.loadMoreStreaksLeaderboards()
            }
        )
    }
}
