package com.growthday.models.state

import com.growthday.models.ChallengeTab
import com.growthday.models.ChallengeUiModel
import com.growthday.services.api.FetchStatus

data class ViewAllChallengeUiState(
    val selectedTab: ChallengeTab = ChallengeTab.ACTIVE,
    val activeChallenges: List<ChallengeUiModel> = emptyList(),
    val completedChallenges: List<ChallengeUiModel> = emptyList(),
    val status: FetchStatus = FetchStatus.LOADING_DATA,
)
