package com.growthday.extensions

import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import com.growthday.enums.PlayerMode
import com.growthday.models.state.MediaPlayerUIState

fun Modifier.miniPlayerPadding(
    playerVisible: Boolean,
    playerMode: PlayerMode
): Modifier {
    return if (playerVisible && playerMode == PlayerMode.MINI) {
        this.then(
            Modifier
                .padding(bottom = MediaPlayerUIState.miniPlayerHeight)
        )
    } else this
}
