package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.RecentlyPlayed

sealed interface DashboardState {
    data class Data(
        val profileState: ProfileState,
        val dailyFireState: DailyFireState,
        val featuredVideoState: FeaturedVideoState,
        val recentlyPlayed: List<RecentlyPlayed>? = emptyList()
    ) : DashboardState

    sealed interface Initial : DashboardState {
        data object Loading : Initial
        data object Error : Initial
    }
}

sealed interface DailyFireState {
    data object Loading : DailyFireState
    data class Data(val dailyFire: Entity) : DailyFireState
    data object Error : DailyFireState
}

sealed interface FeaturedVideoState {
    data object Loading : FeaturedVideoState
    data class Data(val featuredVideo: Entity) : FeaturedVideoState
    data object Error : FeaturedVideoState
}
