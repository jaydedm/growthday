package com.growthday.services.repository

import android.content.Context
import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.StreaksRepository
import com.growthday.enums.DailyStreakStatus
import com.growthday.models.state.StreakState
import com.growthday.services.api.requests.DashboardRequests
import com.growthday.services.api.response.Response
import com.growthday.services.datastore.StreakPreferencesData
import com.growthday.services.datastore.readFromStreakDataStore
import com.growthday.services.datastore.saveToStreakDataStore
import com.growthday.utils.getCurrentWeek
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class StreaksRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : StreaksRepository {

    override suspend fun getStreakStateFlow(): Flow<Response<StreakState>> = flow {
        emit(Response.Loading)
        try {
            val owner = Amplify.Auth.getCurrentUser().userId
            DashboardRequests.listDashboardStreaks(owner).let { streaks ->
                val streaks = streaks
                var activeCount: Int = 0
                streaks.firstOrNull()?.let {
                    activeCount = getActiveStreakCount(it)
                }
                val dailyStreakStatus = getWeeklyStreakStatus(streaks)

                emit(Response.Success(StreakState.Data(streaks, activeCount, dailyStreakStatus)))
            }
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }

    fun getActiveStreakCount(streak: DashboardStreak): Int {
        var activeCount: Int = 0
        try {
            val activeCountFromRemote = streak.count
            val activeCountFromLocal = context.readFromStreakDataStore(
                StreakPreferencesData.STREAK_COUNT,
                Int::class.java
            ) ?: 0

            if (activeCountFromRemote == 0) {
                context.saveToStreakDataStore(StreakPreferencesData.STREAK_COUNT, 0)
                return 0
            }

            // return whichever is larger
            if (activeCountFromRemote > activeCountFromLocal) {
                activeCount = activeCountFromRemote
            } else {
                activeCount = activeCountFromLocal
            }

            // save to local storage
            context.saveToStreakDataStore(StreakPreferencesData.STREAK_COUNT, activeCount)
        } catch (e: Exception) {
            println("Error getting active streak count: ${e.message}")
        }

        return activeCount
    }

    /**
     * Gets the streak status for each day of the current week
     *
     * @return List of DailyStreakStatus representing the status of each day:
     * - CURRENT for today
     * - COMPLETE if there was streak activity on the previous day
     * - INCOMPLETE otherwise
     */
    private fun getWeeklyStreakStatus(streaks: List<DashboardStreak>): List<DailyStreakStatus> {
        val activeDays = getActiveDays(streaks)
        val currentWeek = getCurrentWeek()
        val today = LocalDate.now(ZoneId.systemDefault())

        return currentWeek.map { date ->

            val localDate = date.toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate()

            when {
                localDate == today -> DailyStreakStatus.CURRENT

                activeDays.any { activeDate ->
                    activeDate.toInstant()
                        .atZone(ZoneId.systemDefault())
                        .toLocalDate() == today.minusDays(1)
                } -> DailyStreakStatus.COMPLETE

                else -> DailyStreakStatus.INCOMPLETE
            }
        }
    }

    /**
     * Generates a set of all active [Date]s from a list of [DashboardStreak]s.
     *
     * For each streak, this method:
     * 1. Converts the start and last active dates to LocalDate
     * 2. If the streak spans multiple days, generates all dates between start and last active date (inclusive)
     * 3. If the streak is a single day, adds just the start date
     *
     * @param streaks List of DashboardStreak objects containing streak information
     * @return Set<Date> containing all dates where there was streak activity, with each date normalized to start of day
     *
     * Example:
     * For a streak from 2024-01-01 to 2024-01-03, it will return a set containing:
     * [2024-01-01 00:00:00, 2024-01-02 00:00:00, 2024-01-03 00:00:00]
     */
    private fun getActiveDays(streaks: List<DashboardStreak>): Set<Date> {
        return streaks.flatMap { streak ->
            val startDate = streak.startDate.toDate().toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate()

            val lastActiveDate = streak.lastActiveDate.toDate().toInstant()
                .atZone(ZoneId.systemDefault())
                .toLocalDate()

            if (startDate.isBefore(lastActiveDate) || startDate.isEqual(lastActiveDate)) {
                val dates = mutableListOf<Date>()
                var currentDate = startDate

                while (!currentDate.isAfter(lastActiveDate)) {
                    dates.add(
                        Date.from(
                            currentDate.atStartOfDay(ZoneId.systemDefault())
                                .toInstant()
                        )
                    )
                    currentDate = currentDate.plusDays(1)
                }
                dates
            } else {
                listOf(streak.startDate.toDate())
            }
        }.toSet()
    }
}
