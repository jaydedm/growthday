package com.growthday.models.state

import com.growthday.models.Meetup

sealed interface DailyCallState {
    sealed interface Initial : DailyCallState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetup: Meetup? = null,
        val displayName: String,
    ) : DailyCallState
}
