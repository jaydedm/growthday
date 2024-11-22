package com.growthday.domain.usecase

import com.growthday.domain.repository.MediaPlayerRepository
import javax.inject.Inject

class InitializeMediaControllerUseCase @Inject constructor(
    private val mediaPlayerRepository: MediaPlayerRepository
) {
    fun invoke() {
        mediaPlayerRepository.initialize()
    }
}
