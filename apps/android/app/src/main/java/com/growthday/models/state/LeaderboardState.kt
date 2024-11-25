package com.growthday.models.state

import com.braze.models.cards.Card
import com.growthday.R
import com.growthday.models.SyncLeaderboard
import java.util.Date

sealed interface LeaderboardState {
    data object Loading : LeaderboardState
    data object Error : LeaderboardState
    data class Data(
        val leaderboards: Leaderboards = Leaderboards.Loading,
        val selectedMonth: Date = Date(),
        val uiState: LeaderboardsUIState = LeaderboardsUIState(),
        val streakState: StreakState = StreakState.Loading,
        val incentiveCard: Card? = null
    ) : LeaderboardState
}

sealed interface Leaderboards {
    data object Loading : Leaderboards
    data object Error : Leaderboards
    data class Data(
        val ownerLeaderboard: SyncLeaderboardsState,
        val streaksLeaderboard: SyncLeaderboardsState,
        val coinsLeaderboard: SyncLeaderboardsState,
        val referralsLeaderboard: SyncLeaderboardsState,
    ) : Leaderboards
}

sealed interface SyncLeaderboardsState {
    data object Loading : SyncLeaderboardsState
    data object Error : SyncLeaderboardsState
    data class Data(
        val items: List<SyncLeaderboard>,
    ) : SyncLeaderboardsState
}

data class LeaderboardsUIState(
    val selectedTab: LeaderboardType = LeaderboardType.STREAKS,
)

enum class LeaderboardType(val titleResId: Int) {
    STREAKS(R.string.streaks),
    COINS(R.string.coins),
    AMBASSADORS(R.string.ambassadors);
}
