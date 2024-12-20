package com.growthday.services.repository

import android.content.Context
import android.util.Log
import androidx.datastore.preferences.core.edit
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.DashboardProgress
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.GrowthLoopRepository
import com.growthday.models.room.dao.DashboardCardItemDao
import com.growthday.models.room.dao.GrowthLoopDao
import com.growthday.models.room.entities.DashboardCardItemModel
import com.growthday.models.room.entities.GrowthLoopModel
import com.growthday.models.room.entities.GrowthLoopProgressModel
import com.growthday.models.room.entities.GrowthLoopStepModel
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.GrowthLoopEvent
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.requests.DashboardProgressInput
import com.growthday.services.api.requests.DashboardProgressItem
import com.growthday.services.api.requests.DashboardRequests
import com.growthday.services.datastore.StreakPreferencesData
import com.growthday.services.datastore.readFromStreakDataStore
import com.growthday.services.datastore.streakDataStore
import com.growthday.utils.formattedAsYYYYMMDD
import com.growthday.utils.toISOString
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.withContext
import java.util.Date
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class GrowthLoopRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context,
    private val growthLoopDao: GrowthLoopDao,
    private val dashboardCardItemDao: DashboardCardItemDao
) : GrowthLoopRepository {
    private val _isShowingCompletionModal = MutableStateFlow(false)
    override val isShowingCompletionModal: StateFlow<Boolean> = _isShowingCompletionModal

    override fun hideCompletionModal() {
        _isShowingCompletionModal.value = false
    }

    override suspend fun getStepBy(id: String): GrowthLoopStepModel? {
        var step: GrowthLoopStepModel? = null
        val userId = Amplify.Auth.getCurrentUser().userId
        withContext(Dispatchers.IO) {
            val currentProgress = growthLoopDao.getProgressBy(userId, Date().formattedAsYYYYMMDD())
            currentProgress?.let {
                step = it.growthLoopSteps.find { step -> step.stepId == id }
            }
        }
        return step
    }

    // Fetches DashboardProgress from dynamo and updates local db with the response
    override suspend fun updateLocalProgress() {
        try {
            val userId = Amplify.Auth.getCurrentUser().userId
            val res = DashboardRequests.getDashboardProgressBy(userId, Date())
            if (res == null) {
                withContext(Dispatchers.IO) {
                    growthLoopDao.deleteProgressBy(userId, Date().formattedAsYYYYMMDD())
                }
            } else {
                withContext(Dispatchers.IO) {
                    storeProgress(res)
                }
            }
        } catch (e: Exception) {
            Log.e("GrowthLoopRepository", "Error fetching progress from remote", e)
        }
    }

    override suspend fun getLocalProgress(): GrowthLoopProgressModel? {
        var progress: GrowthLoopProgressModel? = null
        val userId = Amplify.Auth.getCurrentUser().userId
        withContext(Dispatchers.IO) {
            progress = growthLoopDao.getProgressBy(userId, Date().formattedAsYYYYMMDD())
        }
        return progress
    }

    override suspend fun upsertProgress(id: String) {
        withContext(Dispatchers.IO) {
            val userId = Amplify.Auth.getCurrentUser().userId

            val currentProgress =
                growthLoopDao.getProgressBy(userId, Date().formattedAsYYYYMMDD())

            val localDashboardCards =
                dashboardCardItemDao.getBy(Date().formattedAsYYYYMMDD())

            if (currentProgress == null) {
                createProgress(
                    owner = userId,
                    cardId = id,
                    dashboardCards = localDashboardCards
                )
            } else if (
            // Only update progress if the growth loop has not been completed, and the growth loop step hasn't previously been completed
                currentProgress.growthLoop.completeTime == null &&
                currentProgress.growthLoopSteps.firstOrNull { it.stepId == id }?.completeTime == null
            ) {
                updateProgress(
                    owner = userId,
                    cardId = id,
                    currentProgress = currentProgress
                )
            }
        }
    }

    private suspend fun createProgress(
        owner: String,
        cardId: String,
        dashboardCards: List<DashboardCardItemModel>,
    ) {
        val dashboardSteps = dashboardCards.map { card ->
            var stepCompleteTime =
                if (card.id == cardId) Temporal.DateTime(Date().toISOString()) else null
            DashboardProgressItem(
                parentId = card.id,
                completeTime = stepCompleteTime
            )
        }

        DashboardRequests.createDashboardProgress(
            DashboardProgressInput(
                date = Date().formattedAsYYYYMMDD(),
                owner = owner,
                children = dashboardSteps,
                completeTime = null
            )
        )?.let {
            storeProgress(it)
        }
    }

    private suspend fun updateProgress(
        owner: String,
        cardId: String,
        currentProgress: GrowthLoopProgressModel,
    ) {
        val updatedDashboardSteps = currentProgress.growthLoopSteps.map { step ->
            if (step.stepId == cardId) {
                step.copy(completeTime = Temporal.DateTime(Date().toISOString()))
                    .toDashboardProgressItem()
            } else {
                step.toDashboardProgressItem()
            }
        }

        // Check if all steps are complete
        val allComplete = updatedDashboardSteps.all { step -> step.completeTime != null }
        val loopCompleteTime = if (allComplete) Temporal.DateTime(Date().toISOString()) else null

        if (allComplete) {
            var localActiveStreakCount = context.readFromStreakDataStore(
                StreakPreferencesData.STREAK_COUNT, Int::class.java
            ) ?: 0
            localActiveStreakCount += 1
            context.streakDataStore.edit {
                val key = StreakPreferencesData.STREAK_COUNT.createKey(owner)
                it[key] = localActiveStreakCount.toString()
            }
            _isShowingCompletionModal.value = true
            AnalyticsService.track(
                GrowthLoopEvent(
                    stepsCompleted = updatedDashboardSteps.size,
                    streakCount = localActiveStreakCount,
                    type = GrowthLoopEventType.LOOP_COMPLETED
                )
            )
        }

        DashboardRequests.updateDashboardProgress(
            DashboardProgressInput(
                date = currentProgress.growthLoop.date,
                owner = owner,
                children = updatedDashboardSteps,
                completeTime = loopCompleteTime
            )
        )?.let {
            storeProgress(it)
        }
    }

    // Store dashboard (growth loop) progress in local room db
    private suspend fun storeProgress(progress: DashboardProgress) {
        growthLoopDao.insertProgressWithSteps(
            GrowthLoopModel(
                date = progress.date.format(),
                owner = progress.owner,
                completeTime = progress.completeTime
            ),
            steps = progress.children.map { child ->
                GrowthLoopStepModel(
                    stepId = child.parentId,
                    completeTime = child.completeTime,
                    date = progress.date.format(),
                )
            }
        )
    }
}
