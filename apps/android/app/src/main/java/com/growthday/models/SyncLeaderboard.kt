package com.growthday.models

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.LeaderboardDashboardStreak
import com.amplifyframework.datastore.generated.model.UserProfile

data class SyncLeaderboard(
    var highestStreakCountAndTotalCoinsCount: String,
    var totalStreaksCount: Int,
    var highestStreakCount: Int,
    var totalCoinsCount: Int,
    var totalReferralsCount: Int,
    var totalLeadsCount: Int?,
    val month: String,
    var ranking: Int?,
    val owner: String,
    var profile: UserProfile?,
    var dashboardStreaks: List<LeaderboardDashboardStreak>?,
    var createdAt: Temporal.DateTime?,
    var updatedAt: Temporal.DateTime?
)
