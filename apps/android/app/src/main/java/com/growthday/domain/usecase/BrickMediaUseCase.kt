package com.growthday.domain.usecase

import com.growthday.domain.repository.MediaPreferencesRepository
import javax.inject.Inject

class BrickMediaUseCase @Inject constructor(
    private val mediaPreferencesRepository: MediaPreferencesRepository
) {
    fun invoke(mediaId: String) {
        mediaPreferencesRepository.brickMedia(mediaId)
    }
}
