package com.growthday.domain.repository

import androidx.media3.session.MediaController
import kotlinx.coroutines.flow.StateFlow

interface MediaPlayerRepository {
    fun initialize()
    fun getMediaController(): StateFlow<MediaController?>
}
