package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.RecentlyPlayed

sealed interface DashboardState {
    data class Data(
        val profileState: ProfileState,
        val recentlyPlayed: List<RecentlyPlayed>? = emptyList(),
        val dashboardCardState: DashboardCardState,
        val growthLoopState: GrowthLoopState
    ) : DashboardState

    sealed interface Initial : DashboardState {
        data object Loading : Initial
        data object Error : Initial
    }
}

sealed interface DashboardCardItemState {
    data object Loading : DashboardCardItemState
    data object Error : DashboardCardItemState
    data class Data(
        val id: String,
        val entity: Entity? = null,
    ) : DashboardCardItemState
}

sealed interface DashboardCardState {
    data object Loading : DashboardCardState
    data object Error : DashboardCardState
    data class Data(
        val dailyFireState: DashboardCardItemState,
        val featuredVideo: DashboardCardItemState,
        val mindsetCardState: DashboardCardItemState,
        val checklistCardState: DashboardCardItemState,
        val eveningReviewCardState: DashboardCardItemState,
    ) : DashboardCardState
}

