package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.media3.common.Player
import com.growthday.domain.usecase.GetDashboardCardItemByEntityIdUseCase
import com.growthday.domain.usecase.UpsertGrowthLoopProgressUseCase
import com.growthday.services.api.response.Response
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Date
import javax.inject.Inject

class GrowthLoopProgressListener @Inject constructor(
    private val upsertGrowthLoopProgress: UpsertGrowthLoopProgressUseCase,
    private val getDashboardCardByEntityId: GetDashboardCardItemByEntityIdUseCase,
    override val player: Player,
) : BasePlayerListener() {
    override val TAG = "GrowthLoopProgressListener"
    override var job: Job? = null
    private val growthLoopStepCompletionThreshold = 10.0

    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying && job == null) {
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
                    currentMediaItem?.mediaId?.let { entityId ->
                        val currentPlaybackPercentage = getCurrentPlaybackPercentage()
                        if (currentPlaybackPercentage >= growthLoopStepCompletionThreshold) {
                            withContext(Dispatchers.IO) {
                                getDashboardCardByEntityId.invoke(entityId).collect {
                                    if (it is Response.Success) {
                                        upsertGrowthLoopProgress.invoke(
                                            it.data.id,
                                            Date()
                                        )
                                    }
                                }
                            }
                        }
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "Error while updating growth loop progress: ${e.message}")
                }
                delay(15000)
            }
        }
    }
}
