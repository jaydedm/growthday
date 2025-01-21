package com.growthday.services.repository

import android.content.Context
import androidx.datastore.preferences.core.edit
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.StreaksRepository
import com.growthday.enums.DailyStreakStatus
import com.growthday.models.state.StreakState
import com.growthday.services.datastore.StreakPreferencesData
import com.growthday.services.datastore.readFromStreakDataStore
import com.growthday.services.datastore.saveToStreakDataStore
import com.growthday.services.datastore.streakDataStore
import com.growthday.utils.getCurrentWeek
import dagger.hilt.android.qualifiers.ApplicationContext
import java.time.LocalDate
import java.time.OffsetDateTime
import java.time.ZoneId
import java.util.Date
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class StreaksRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : StreaksRepository {

    /**
     * The primary purpose of this method is to allow for the optimistic update of the UI
     * Increments the active streak count in data store, adds a new streak to the streaks in the
     * provided streakState, updates the weekly streak status, and returns the updated streak state.
     * */
    override suspend fun updateStreakState(streakState: StreakState.Data): StreakState.Data {
        val owner = Amplify.Auth.getCurrentUser().userId
        val streaks = streakState.streaks.toMutableList()
        val highestStreak = streakState.highestMonthlyCount
        var activeCount: Int = streaks.firstOrNull()?.let { getActiveStreakCount(it) } ?: 0
        val timezoneOffsetSeconds = OffsetDateTime.now().offset.totalSeconds
        val date = Temporal.Date(
            Date(),
            timezoneOffsetSeconds
        )
        activeCount += 1
        context.streakDataStore.edit {
            val key = StreakPreferencesData.STREAK_COUNT.createKey(owner)
            it[key] = activeCount.toString()
        }
        streaks.add(
            DashboardStreak.builder()
                .startDate(date)
                .lastActiveDate(date)
                .count(0)
                .owner(owner)
                .build()
        )
        val dailyStreakStatus = getWeeklyStreakStatus(streaks)
        return StreakState.Data(streaks, activeCount, highestStreak, dailyStreakStatus)
    }

    /**
     * Calculates the current active streak count based on streak data and local storage.
     * The active streak count represents consecutive days of activity and is maintained
     * through a combination of backend streak data and local persistence.
     *
     * The method determines activity status by comparing the streak's last active date
     * with today and yesterday. It then reconciles this with locally stored count data,
     * choosing the higher value between backend and local storage when the streak is active.
     *
     * Key behaviors:
     * - A streak is considered "recently active" if the last activity was today or yesterday
     * - If not recently active, the streak count resets to 0
     * - If recently active, uses the whichever value is higher (local count from datastore or count from db)
     * - Local storage is updated to maintain consistency across app sessions
     *
     * @param streak The DashboardStreak object containing backend streak information
     * @return The current active streak count. Returns:
     *         - 0 if the streak is not recently active
     *         - The locally stored count if recently active and higher than backend
     *         - The backend count if recently active and higher than local storage
     *         - 0 if an error occurs during processing
     */
    override fun getActiveStreakCount(streak: DashboardStreak): Int {
        val today = LocalDate.now(ZoneId.systemDefault())
            .atStartOfDay()

        val lastActive = streak.lastActiveDate.toDate().toInstant()
            .atZone(ZoneId.of("UTC"))
            .toLocalDate()
            .atStartOfDay()

        val isRecentlyActive = lastActive.equals(today) || lastActive.equals(today.minusDays(1))
        var activeCount: Int = 0

        try {

            val activeCountFromLocal = context.readFromStreakDataStore(
                StreakPreferencesData.STREAK_COUNT,
                Int::class.java
            ) ?: 0

            activeCount = activeCountFromLocal

            if (!isRecentlyActive) {
                context.saveToStreakDataStore(StreakPreferencesData.STREAK_COUNT, 0)
                activeCount = 0
            }

            if (isRecentlyActive && streak.count > activeCountFromLocal) {
                context.saveToStreakDataStore(StreakPreferencesData.STREAK_COUNT, streak.count)
                activeCount = streak.count
            }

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
                localDate == today && !activeDays.contains(today) -> DailyStreakStatus.CURRENT

                activeDays.any { activeDate ->
                    activeDate == localDate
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
    private fun getActiveDays(streaks: List<DashboardStreak>): Set<LocalDate> {
        return streaks.flatMap { streak ->
            val startDate = streak.startDate.toDate().toInstant()
                .atZone(ZoneId.of("UTC"))
                .toLocalDate()

            val lastActiveDate = streak.lastActiveDate.toDate().toInstant()
                .atZone(ZoneId.of("UTC"))
                .toLocalDate()

            if (startDate.isBefore(lastActiveDate) || startDate.isEqual(lastActiveDate)) {
                val dates = mutableListOf<LocalDate>()
                var currentDate = startDate

                while (!currentDate.isAfter(lastActiveDate)) {
                    dates.add(
                        currentDate.atStartOfDay(ZoneId.of("UTC")).toLocalDate()
                    )
                    currentDate = currentDate.plusDays(1)
                }
                dates
            } else {
                listOf(
                    streak.startDate.toDate().toInstant()
                        .atZone(ZoneId.of("UTC"))
                        .toLocalDate()
                )
            }
        }.toSet()
    }

    override fun buildStreakState(
        streaks: List<DashboardStreak>,
        highestMonthlyCount: Int
    ): StreakState {
        var activeCount: Int = 0
        streaks.firstOrNull()?.let {
            activeCount = getActiveStreakCount(it)
        }
        val dailyStreakStatus = getWeeklyStreakStatus(streaks)
        return StreakState.Data(streaks, activeCount, highestMonthlyCount, dailyStreakStatus)
    }
}
