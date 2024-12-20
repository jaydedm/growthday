package com.growthday.models.state

import android.content.res.Configuration
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.gestures.AnchoredDraggableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.unit.dp
import androidx.lifecycle.MutableLiveData
import com.growthday.enums.PlayerMode

object MediaPlayerUIState {
    const val CONTROLS_HIDE_DELAY = 5000L
    val isVisible = MutableLiveData(false)
    val controlsOverlayVisible = MutableLiveData(true)
    var lastControlInteractionTime by mutableLongStateOf(System.currentTimeMillis())
    val dragProgress = MutableLiveData(1f)
    val miniPlayerHeight = 70.dp
    val draggableState = MutableLiveData<AnchoredDraggableState<PlayerMode>?>(null)
    val mode = MutableLiveData(PlayerMode.FULL)
    val isBricked = MutableLiveData(false)
    val settingsDialogueVisible = MutableLiveData(false)
    val portraitPlayerDragProgress = MutableLiveData(0f)
    val currentOrientation = MutableLiveData(Configuration.ORIENTATION_PORTRAIT)


    @OptIn(ExperimentalFoundationApi::class)
    fun reset() {
        isVisible.value = false
        controlsOverlayVisible.value = true
        settingsDialogueVisible.value = false
        draggableState.value = null
        isBricked.value = false
    }

    fun resetLastControlInteractionTime() {
        lastControlInteractionTime = System.currentTimeMillis()
    }
}
