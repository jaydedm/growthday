package com.growthday.services.repository

import android.content.Context
import android.util.Log
import androidx.datastore.preferences.core.edit
import com.amplifyframework.api.ApiException
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelSubscription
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
import com.growthday.services.api.requests.DashboardProgressInput
import com.growthday.services.api.requests.DashboardProgressItem
import com.growthday.services.api.requests.DashboardRequests
import com.growthday.services.datastore.StreakPreferencesData
import com.growthday.services.datastore.readFromStreakDataStore
import com.growthday.services.datastore.streakDataStore
import com.growthday.utils.toISOString
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.FlowPreview
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch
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
    private var onProgressCreate: Job? = null
    private var onProgressUpdate: Job? = null
    private val coroutineScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    override val isShowingCompletionModal: StateFlow<Boolean> = _isShowingCompletionModal

    override fun hideCompletionModal() {
        _isShowingCompletionModal.value = false
    }

    override fun subscribeToProgress() {
        startCreateSubscription()
        startUpdateSubscription()
    }

    override fun cancelProgressSubscriptions() {
        onProgressCreate?.cancel()
        onProgressUpdate?.cancel()
    }

    override suspend fun getStepBy(id: String): GrowthLoopStepModel? {
        var step: GrowthLoopStepModel? = null
        val userId = Amplify.Auth.getCurrentUser().userId
        withContext(Dispatchers.IO) {
            val currentProgress = growthLoopDao.getProgressBy(userId, Date())
            currentProgress?.let {
                step = it.growthLoopSteps.find { step -> step.stepId == id }
            }
        }
        return step
    }

    // Fetches DashboardProgress from dynamo and updates local db with the response
    override suspend fun fetchProgress() {
        try {
            val userId = Amplify.Auth.getCurrentUser().userId
            DashboardRequests.getDashboardProgressBy(userId, Date())?.let {
                withContext(Dispatchers.IO) {
                    storeProgress(it)
                }
            }
        } catch (e: Exception) {
            Log.e("GrowthLoopRepository", "Error fetching progress from remote", e)
        }
    }

    override suspend fun upsertProgress(id: String, stepCompleteTime: Date) {
        withContext(Dispatchers.IO) {
            val userId = Amplify.Auth.getCurrentUser().userId
            val currentProgress = growthLoopDao.getProgressBy(userId, stepCompleteTime)
            val localDashboardCards = dashboardCardItemDao.getBy(stepCompleteTime)
            if (currentProgress == null) {
                createProgress(
                    owner = userId,
                    stepId = id,
                    stepCompleteTime = Temporal.DateTime(stepCompleteTime.toISOString()),
                    dashboardCards = localDashboardCards
                )
            } else if (currentProgress.growthLoop.completeTime == null) {
                updateProgress(
                    owner = userId,
                    cardId = id,
                    stepCompleteTime = Temporal.DateTime(stepCompleteTime.toISOString()),
                    currentProgress = currentProgress
                )
            }
        }
    }

    private suspend fun createProgress(
        owner: String,
        stepId: String,
        stepCompleteTime: Temporal.DateTime,
        dashboardCards: List<DashboardCardItemModel>,
    ) {
        val dashboardSteps = dashboardCards.map { card ->
            var stepCompleteTime = if (card.id == stepId) stepCompleteTime else null
            DashboardProgressItem(
                parentId = card.id,
                completeTime = stepCompleteTime
            )
        }

        DashboardRequests.createDashboardProgress(
            DashboardProgressInput(
                date = stepCompleteTime.toDate(),
                owner = owner,
                children = dashboardSteps,
                completeTime = null
            )
        )
    }

    private suspend fun updateProgress(
        owner: String,
        cardId: String,
        stepCompleteTime: Temporal.DateTime,
        currentProgress: GrowthLoopProgressModel,
    ) {
        val updatedDashboardSteps = currentProgress.growthLoopSteps.map { step ->
            if (step.stepId == cardId) {
                step.copy(completeTime = stepCompleteTime).toDashboardProgressItem()
            } else {
                step.toDashboardProgressItem()
            }
        }

        // Check if all steps are complete
        val allComplete = updatedDashboardSteps.all { step -> step.completeTime != null }
        val loopCompleteTime = if (allComplete) stepCompleteTime else null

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
        }

        DashboardRequests.updateDashboardProgress(
            DashboardProgressInput(
                date = currentProgress.growthLoop.date,
                owner = owner,
                children = updatedDashboardSteps,
                completeTime = loopCompleteTime
            )
        )
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private fun startCreateSubscription() {
        onProgressCreate?.cancel()
        onProgressCreate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onCreate(DashboardProgress::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<DashboardProgress>()
                Amplify.API.subscribe(req)
                    .catch {
                        val err = it
                        Log.e("GrowthLoopRepository", "onCreate Subscription Error:", err)
                    }
                    .collect {
                        storeProgress(it.data)
                    }
            } catch (notEstablished: ApiException) {
                Log.e(
                    "GrowthLoopRepository",
                    "onProgressCreate Subscription not established",
                    notEstablished
                )
            } catch (e: NullPointerException) {
                Log.e("GrowthLoopRepository", "NullPointerException", e)
            } catch (e: Exception) {
                Log.e("GrowthLoopRepository", "Unknown Exception", e)
            }
        }
    }

    @OptIn(ExperimentalCoroutinesApi::class, FlowPreview::class)
    private fun startUpdateSubscription() {
        onProgressUpdate?.cancel()
        onProgressUpdate = coroutineScope.launch {
            try {
                val req =
                    (ModelSubscription.onUpdate(DashboardProgress::class.java) as AppSyncGraphQLRequest).newBuilder()
                        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
                        .build<DashboardProgress>()
                Amplify.API.subscribe(req)
                    .catch {
                        val err = it
                        Log.e("GrowthLoopRepository", "onCreate Subscription Error:", err)
                    }
                    .collect {
                        storeProgress(it.data)
                    }
            } catch (notEstablished: ApiException) {
                Log.e(
                    "GrowthLoopRepository",
                    "onProgressUpdate Subscription not established",
                    notEstablished
                )
            } catch (e: NullPointerException) {
                Log.e("GrowthLoopRepository", "NullPointerException", e)
            } catch (e: Exception) {
                Log.e("GrowthLoopRepository", "Unknown Exception", e)
            }
        }
    }

    // Store dashboard (growth loop) progress in local room db
    private suspend fun storeProgress(progress: DashboardProgress) {
        growthLoopDao.insertProgressWithSteps(
            GrowthLoopModel(
                date = progress.date.toDate(),
                owner = progress.owner,
                completeTime = progress.completeTime
            ),
            steps = progress.children.map { child ->
                GrowthLoopStepModel(
                    stepId = child.parentId,
                    completeTime = child.completeTime,
                    date = progress.date.toDate(),
                )
            }
        )
    }
}
