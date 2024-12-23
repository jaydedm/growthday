package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.lifecycle.LiveData
import androidx.media3.common.Player
import androidx.media3.common.Tracks
import com.growthday.domain.usecase.BrickMediaUseCase
import com.growthday.domain.usecase.GetMediaControllerUseCase
import com.growthday.domain.usecase.IsMediaBrickedUseCase
import com.growthday.enums.Entitlement
import com.growthday.enums.ParameterStoreKey
import com.growthday.enums.PlayerMode
import com.growthday.extensions.isLiveEvent
import com.growthday.models.state.MediaPlayerUIState
import com.growthday.services.RevenueCatService
import com.growthday.services.StatsigService
import com.growthday.services.api.queries.getEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit
import javax.inject.Inject

class PlayNBrickListener @Inject constructor(
    private val getMediaControllerUseCase: GetMediaControllerUseCase,
    private val brickMedia: BrickMediaUseCase,
    private val isMediaBricked: IsMediaBrickedUseCase,
    override val player: Player
) : BasePlayerListener() {
    override val TAG: String = "PlayNBrickListener"
    override var job: Job? = null
    private var observeEntitlementsJob: Job? = null
    private var enforceEntitlementsAt = 0
    private var requiredEntitlements: List<Entitlement> = emptyList()
    private val isBricked: LiveData<Boolean> get() = MediaPlayerUIState.isBricked

    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying && job == null) {
            currentMediaItem?.let {
                job = startJob()
            }
        }
        if (!isPlaying) {
            stopJob()
        }
    }

    override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) {
        if (MediaPlayerUIState.isBricked.value == true) {
            player.playWhenReady = false
        }
    }

    override fun onTracksChanged(tracks: Tracks) {
        if (MediaPlayerUIState.isBricked.value == true) {
            MediaPlayerUIState.isBricked.value = false
        }
    }

    override fun startJob(): Job {
        return CoroutineScope(Dispatchers.Main).launch {
            while (isActive) {
                if (isBricked.value == false) {
                    updateEntitlementInfo()
                    val enforceEntitlementsAtMillis =
                        TimeUnit.SECONDS.toMillis(enforceEntitlementsAt.toLong())
                    if (
                        currentPosition.toLong() >= enforceEntitlementsAtMillis &&
                        requiredEntitlements.isNotEmpty()
                    ) {
                        enforceEntitlements()
                    }
                }
                delay(15000)
            }
        }
    }

    private suspend fun updateEntitlementInfo() {
        currentMediaItem?.mediaId?.let { id ->
            try {
                getEntity(id)?.let { entity ->
                    this.enforceEntitlementsAt = entity.enforceEntitlementsAt?.let {
                        it
                    } ?: StatsigService.getDouble(ParameterStoreKey.ENFORCE_ENTITLEMENTS_AT).toInt()

                    this.requiredEntitlements = entity.requiredEntitlements?.let {
                        it.mapNotNull { rawValue ->
                            rawValue?.let { Entitlement.fromValue(it) }
                        }
                    } ?: emptyList()

                    startObservingEntitlements(this.requiredEntitlements)

                    Log.i(
                        TAG,
                        "Updated Entitlement Info, enforceEntitlementsAt: $enforceEntitlementsAt, requiredEntitlements: $requiredEntitlements"
                    )
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error updating entitlements", e)
                setDefaultValues()
            }
        } ?: setDefaultValues()
    }

    private suspend fun enforceEntitlements() {
        currentMediaItem?.let { mediaItem ->
            if (!RevenueCatService.hasValidEntitlement(requiredEntitlements)) {
                val mediaController = getMediaControllerUseCase.invoke().value

                // If the current media item is a live event and hasn't been bricked previously,
                // set player mode to bricked, wait 5 minutes, and then brick the media item.
                if (currentMediaItem?.isLiveEvent() == true && !isMediaBricked.invoke(mediaItem.mediaId)) {
                    val audioTrialDuration = 300000L
                    withContext(Dispatchers.Main) {
                        MediaPlayerUIState.apply {
                            isBricked.value = true
                            mode.value = PlayerMode.FULL
                        }
                        launch {
                            delay(audioTrialDuration)
                            mediaController?.pause()
                            brickMedia.invoke(mediaItem.mediaId)
                        }
                    }
                } else {
                    MediaPlayerUIState.apply {
                        isBricked.value = true
                        mode.value = PlayerMode.FULL
                    }
                    mediaController?.pause()
                    brickMedia.invoke(mediaItem.mediaId)
                }
            } else {
                Log.i(TAG, "Entitlements are valid, not bricking media item")
            }
        }
    }

    private fun setDefaultValues() {
        StatsigService.getDouble(ParameterStoreKey.ENFORCE_ENTITLEMENTS_AT).let {
            enforceEntitlementsAt = it.toInt()
        }
        requiredEntitlements = emptyList()
    }

    private fun startObservingEntitlements(requiredEntitlements: List<Entitlement>) {
        if (observeEntitlementsJob?.isActive == true) return
        observeEntitlementsJob = CoroutineScope(Dispatchers.Main).launch {
            if (requiredEntitlements.isNotEmpty()) {
                RevenueCatService.observeEntitlementStatus(requiredEntitlements).collect {
                    if (it) {
                        val mediaController = getMediaControllerUseCase.invoke().value
                        MediaPlayerUIState.isBricked.value = false
                        mediaController?.play()
                    }
                }
            }
        }
    }
}
