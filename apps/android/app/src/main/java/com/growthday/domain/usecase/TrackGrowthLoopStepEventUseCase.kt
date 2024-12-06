package com.growthday.domain.usecase

import com.amplifyframework.datastore.generated.model.DashboardCardItemType
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.kotlin.core.Amplify
import com.growthday.domain.repository.GrowthLoopRepository
import com.growthday.domain.repository.StreaksRepository
import com.growthday.models.room.dao.DashboardCardItemDao
import com.growthday.services.analytics.AnalyticsService
import com.growthday.services.analytics.GrowthLoopEvent
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.queries.getEntity
import com.growthday.services.api.requests.DashboardRequests
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import javax.inject.Inject

class TrackGrowthLoopStepEventUseCase @Inject constructor(
    private val growthLoopRepository: GrowthLoopRepository,
    private val streaksRepository: StreaksRepository,
    private val dashboardCardItemDao: DashboardCardItemDao
) {
    suspend fun invoke(eventType: GrowthLoopEventType, cardId: String) {
        withContext(Dispatchers.IO) {
            var taskId: String = ""

            val progress = growthLoopRepository.getLocalProgress()

            val isStepCompleted =
                progress?.growthLoopSteps?.find { it.stepId == cardId }?.completeTime != null

            if (!isStepCompleted) {
                val owner = Amplify.Auth.getCurrentUser().userId
                val completedTaskCount =
                    progress?.growthLoopSteps?.filter { it.completeTime != null }?.size ?: 0

                val streakCount: Int =
                    DashboardRequests.listDashboardStreaks(owner).firstOrNull()?.let {
                        streaksRepository.getActiveStreakCount(it)
                    } ?: 0

                dashboardCardItemDao.getById(cardId)?.let { cardItem ->
                    when (cardItem.type) {
                        DashboardCardItemType.ENTITY -> {
                            cardItem.entityId?.let { entityId ->
                                getEntity(entityId)?.let { entity ->
                                    if (entity.entityType == EntityType.DAILYFIRE) {
                                        taskId = "daily_fire"
                                    }
                                    if (entity.entityType == EntityType.FEATURED_VIDEO) {
                                        taskId = "featured_training"
                                    }
                                }
                            }
                        }

                        DashboardCardItemType.JOURNAL -> {
                            taskId = "morning_journal"
                        }

                        DashboardCardItemType.CHECKLIST -> {
                            taskId = "checklist"
                        }

                        DashboardCardItemType.LIFESCORE -> {
                            taskId = "evening_reflection"
                        }

                        else -> {}
                    }
                    AnalyticsService.track(
                        GrowthLoopEvent(
                            stepId = taskId,
                            type = eventType,
                            stepsCompleted = completedTaskCount,
                            streakCount = streakCount
                        )
                    )
                }
            }
        }
    }
}
