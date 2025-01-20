package com.growthday.domain.repository

import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.growthday.models.state.StreakState

interface StreaksRepository {
    suspend fun updateStreakState(streakState: StreakState.Data): StreakState.Data
    fun buildStreakState(streaks: List<DashboardStreak>, highestMonthlyCount: Int): StreakState
    fun getActiveStreakCount(streak: DashboardStreak): Int
}
