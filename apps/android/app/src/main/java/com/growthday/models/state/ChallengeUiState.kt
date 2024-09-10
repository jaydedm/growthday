package com.growthday.models.state

import com.growthday.models.Challenge
import com.growthday.services.api.FetchStatus

data class ChallengeUiState(
    val challenge: Challenge? = null,
    val status: FetchStatus
)
