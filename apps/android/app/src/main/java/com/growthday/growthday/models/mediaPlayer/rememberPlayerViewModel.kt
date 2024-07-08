package com.growthday.growthday.models.mediaPlayer

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.livedata.observeAsState
import androidx.compose.runtime.remember
import com.growthday.growthday.LocalCastPlayerViewModel
import com.growthday.growthday.LocalExoPlayerViewModel
import com.growthday.growthday.services.MediaPlayerService

/**
 * [rememberPlayerViewModel] Returns the [MediaPlayerViewModel] that is currently in use
 * When [MediaPlayerService.isCasting], returns the [CastPlayerViewModel] - otherwise,
 * the [ExoPlayerViewModel]
 * */
@Composable
fun rememberPlayerViewModel(): MediaPlayerViewModel {
    val isCasting by MediaPlayerService.isCasting.observeAsState(false)
    val exoPlayerModel = LocalExoPlayerViewModel.current
    val castPlayerViewModel = LocalCastPlayerViewModel.current
    return remember(isCasting) {
        if (isCasting)
            castPlayerViewModel
        else
            exoPlayerModel
    }
}
