package com.growthday.domain.repository

interface MediaPreferencesRepository {
    fun getBrickedMediaItem(mediaId: String): Boolean?
    fun brickMedia(mediaId: String)
}
