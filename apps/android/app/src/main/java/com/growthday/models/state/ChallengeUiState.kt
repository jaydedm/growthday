package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.growthday.models.Challenge
import com.growthday.models.ChallengeViewModel.ChallengeTab
import com.growthday.models.DayStatus
import com.growthday.services.api.FetchStatus

data class ChallengeUiState(
    val challenge: Challenge? = null,
    val challengeProgress: ChallengeProgress? = null,
    val status: FetchStatus,
    val selectedTab: ChallengeTab = ChallengeTab.INTRODUCTION,
    val joinCount: Int? = 0,
    val dayStatus: List<DayStatus>? = null
)
