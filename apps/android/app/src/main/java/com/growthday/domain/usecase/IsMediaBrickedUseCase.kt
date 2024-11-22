package com.growthday.domain.usecase

import com.growthday.domain.repository.MediaPreferencesRepository
import javax.inject.Inject

class IsMediaBrickedUseCase @Inject constructor(
    private val mediaPreferencesRepository: MediaPreferencesRepository
) {
    fun invoke(mediaId: String): Boolean {
        val isBricked = mediaPreferencesRepository.getBrickedMediaItem(mediaId)
        return isBricked == true
    }
}
