package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.media3.common.Player
import com.growthday.domain.usecase.GetDashboardCardItemByEntityIdUseCase
import com.growthday.domain.usecase.TrackGrowthLoopStepEventUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.services.analytics.GrowthLoopEventType
import com.growthday.services.api.response.Response
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import javax.inject.Inject

class GrowthLoopProgressListener @Inject constructor(
    private val upsertGrowthLoopProgress: UpsertGrowthLoopProgressUseCase,
    private val getDashboardCardByEntityId: GetDashboardCardItemByEntityIdUseCase,
    private val trackGrowthLoopStepEvent: TrackGrowthLoopStepEventUseCase,
    override val player: Player,
) : BasePlayerListener() {
    override val TAG = "GrowthLoopProgressListener"
    override var job: Job? = null
    private val growthLoopStepCompletionThreshold = 2 * 60 * 1000L

    override fun onIsPlayingChanged(isPlaying: Boolean) {

        super.onIsPlayingChanged(isPlaying)
        if (isPlaying && job == null) {
            CoroutineScope(Dispatchers.Main).launch {
                recordGrowthLoopStepEvent(GrowthLoopEventType.TASK_STARTED)
            }
            job = startJob()
        }

        if (!isPlaying) {
            stopJob()
        }
    }

    override fun startJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (isPlaying) {
                try {
                    if (currentPosition >= growthLoopStepCompletionThreshold) {
                        recordGrowthLoopStepEvent(GrowthLoopEventType.TASK_COMPLETED)
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "Error while updating growth loop progress: ${e.message}")
                }
                delay(15000)
            }
        }
    }

    private suspend fun recordGrowthLoopStepEvent(eventType: GrowthLoopEventType) {
        currentMediaItem?.mediaId?.let { entityId ->
            withContext(Dispatchers.IO) {
                getDashboardCardByEntityId.invoke(entityId).collect {
                    if (it is Response.Success) {
                        trackGrowthLoopStepEvent.invoke(
                            eventType = eventType,
                            cardId = it.data.id
                        )
                        if (eventType == GrowthLoopEventType.TASK_COMPLETED) {
                            upsertGrowthLoopProgress.invoke(
                                it.data.id,
                            )
                        }
                    }
                }
            }
        }
    }
}
