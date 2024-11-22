package com.growthday.models.mediaPlayer

import android.util.Log
import androidx.media3.common.Player
import androidx.media3.common.Tracks
import com.growthday.extensions.isLiveEvent
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class ViewerHeartbeatListener(override val player: Player) : BasePlayerListener() {
    override val TAG = "ViewerHeartbeatListener"
    override var job: Job? = null
    private val viewerHeartbeat = ViewerHeartbeat()

    override fun startJob(): Job {
        return CoroutineScope(Dispatchers.IO).launch {
            try {
                while (isActive) {
                    viewerHeartbeat.updateHeartbeat()
                    delay(30000)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error in heartbeat update job: ${e.message}")
            }
        }
    }

    override fun onIsPlayingChanged(isPlaying: Boolean) {
        super.onIsPlayingChanged(isPlaying)
        if (isPlaying && currentMediaItem?.isLiveEvent() == true) {
            job.let {
                if (it == null) {
                    job = startJob()
                }
            }
        } else {
            stopJob()
        }
    }

    override fun onTracksChanged(tracks: Tracks) {
        super.onTracksChanged(tracks)
        if (tracks.isEmpty) return
        if (currentMediaItem?.isLiveEvent() == true) {
            startHeartbeat(currentMediaItem?.mediaId)
        }
    }

    private fun startHeartbeat(mediaId: String?) {
        mediaId?.let {
            CoroutineScope(Dispatchers.IO).launch {
                viewerHeartbeat.startHeartbeat(it)
            }
        }
    }
}
