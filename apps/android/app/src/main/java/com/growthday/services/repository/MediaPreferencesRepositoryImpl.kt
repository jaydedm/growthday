package com.growthday.services.repository

import android.content.Context
import com.growthday.domain.repository.MediaPreferencesRepository
import com.growthday.services.datastore.MediaPreferencesData
import com.growthday.services.datastore.readFromMediaPreferencesDataStore
import com.growthday.services.datastore.saveToMediaPreferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class MediaPreferencesRepositoryImpl @Inject constructor(
    @ApplicationContext private val context: Context
) : MediaPreferencesRepository {
    override fun getBrickedMediaItem(mediaId: String): Boolean? {
        val brickedMedia = context.readFromMediaPreferencesDataStore(
            key = MediaPreferencesData.BRICKED.createKey(mediaId),
            type = Boolean::class.java
        )
        return brickedMedia
    }

    override fun brickMedia(mediaId: String) {
        context.saveToMediaPreferencesDataStore(
            key = MediaPreferencesData.BRICKED.createKey(mediaId),
            value = true
        )
    }
}
