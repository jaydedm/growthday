package com.growthday.domain.usecase

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.DashboardStreak
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.StreaksRepository
import com.growthday.models.room.dao.GrowthLoopDao
import com.growthday.models.state.StreakState
import com.growthday.services.api.requests.DashboardRequests
import com.growthday.services.api.requests.LeaderboardRequests
import com.growthday.services.api.response.Response
import com.growthday.utils.formattedAsYYYYMMDD
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.ZoneId
import java.util.Date
import javax.inject.Inject

/**
 * Use case that creates StreakState by using GrowthLoopProgress stored in our local Room
 * database and DashboardStreaks fetched via appsync.
 *
 * Because there is a delay between the time a GrowthLoop is completed and a DashboardStreak
 * is generated in Dynamo, we need to update the Streak data response from dynamo with any
 * newer data found in the local DB.
 *
 * By doing this, we can ensure that the most up-to-date streak data is presented between
 * app sessions.
 *
 * The use case follows performs the following actions:
 * 1. Retrieves the current user's streak data from the backend
 * 2. Determines if today's GrowthLoop was completed by examining local database records
 * 3. Verifies if a streak for today already exists
 * 4. Creates a new streak entry if the growth loop is complete but no streak exists for it in dynamo
 *
 * @property growthLoopDao Data access object for querying local growth loop progress
 * @property streakRepository Repository handling streak-related operations and state management
 *
 * @return Flow<Response<StreakState>> A flow that emits:
 *         - Response.Loading when the operation begins
 *         - Response.Success with updated StreakState when processing completes
 *         - Response.Error if any exception occurs during processing
 *
 */
class GetStreakStateUseCase @Inject constructor(
    private val growthLoopDao: GrowthLoopDao,
    private val streakRepository: StreaksRepository,
) {
    fun invoke(): Flow<Response<StreakState>> = flow {
        emit(Response.Loading)
        try {

            val owner = Amplify.Auth.getCurrentUser().userId
            val today = LocalDate.now(ZoneId.systemDefault())
            var streakData = DashboardRequests.listDashboardStreaks(owner)
            val syncLeaderboard = LeaderboardRequests.getOwnerLeaderboardsFor(Date())
            val highestStreak = syncLeaderboard?.highestStreakCount ?: 0

            withContext(Dispatchers.IO) {
                val growthLoopProgress =
                    growthLoopDao.getProgressBy(owner, Date().formattedAsYYYYMMDD())

                val isTodaysGrowthLoopComplete =
                    growthLoopProgress?.growthLoop?.completeTime != null

                val isTodaysStreakComplete = streakData.any {
                    it.startDate.toDate().toInstant()
                        .atZone(ZoneId.of("UTC"))
                        .toLocalDate()
                        .atStartOfDay() == today.atStartOfDay()
                }

                if (isTodaysGrowthLoopComplete && !isTodaysStreakComplete) {
                    streakData.toMutableList().add(
                        DashboardStreak.builder()
                            .startDate(Temporal.Date(Date()))
                            .lastActiveDate(Temporal.Date(Date()))
                            .count(0)
                            .owner(owner)
                            .build()
                    )
                }
            }

            emit(Response.Success(streakRepository.buildStreakState(streakData, highestStreak)))
        } catch (e: Exception) {
            emit(Response.Error(e))
        }
    }
}
