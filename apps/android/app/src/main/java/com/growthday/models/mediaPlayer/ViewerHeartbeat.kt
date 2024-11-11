package com.growthday.models.mediaPlayer

import android.util.Log
import com.growthday.services.api.requests.sendViewHeartbeat
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class ViewerHeartbeat {

    var entityId: String? = null
    private var sessionId: String? = null

    /**
     * Starts the heartbeat for a given media item.
     * Initializes entityId and sessionId by sending an initial heartbeat.
     */
    suspend fun startHeartbeat(entityId: String) {
        this.entityId = entityId
        try {
            val response = withContext(Dispatchers.IO) {
                sendViewHeartbeat(entityId)
            }
            sessionId = response?.sessionId
        } catch (e: Exception) {
            Log.e("ViewerHeartbeat", "Error starting heartbeat: ${e.message}")
        }
    }

    /**
     * Updates the heartbeat by sending the current session ID and entity ID.
     */
    suspend fun updateHeartbeat() {
        val currentEntityId = entityId
        val currentSessionId = sessionId

        if (currentEntityId == null || currentSessionId == null) {
            Log.e("ViewerHeartbeat", "Cannot update heartbeat, entityId or sessionId is missing.")
            return
        }

        try {
            withContext(Dispatchers.IO) {
                sendViewHeartbeat(currentEntityId, currentSessionId)
            }
            Log.d("ViewerHeartbeat", "Heartbeat updated for sessionId: $currentSessionId")
        } catch (e: Exception) {
            Log.e("ViewerHeartbeat", "Error updating heartbeat: ${e.message}")
        }
    }
}
