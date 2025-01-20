package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.growthday.enums.DailyStreakStatus

sealed interface StreakState {
    data object Loading : StreakState
    data object Error : StreakState
    data class Data(
        val streaks: List<DashboardStreak> = emptyList(),
        val activeCount: Int = 0,
        val highestMonthlyCount: Int = 0,
        val weeklyStreakStatus: List<DailyStreakStatus> = emptyList()
    ) : StreakState
}
