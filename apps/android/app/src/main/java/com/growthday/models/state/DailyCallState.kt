package com.growthday.models.state

import com.growthday.models.Meetup
import com.growthday.models.ParticipantDetails

sealed interface DailyCallState {
    sealed interface Initial : DailyCallState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetup: Meetup? = null,
        val displayName: String,
        val onCallState: OnCallState,
    ) : DailyCallState
}

data class OnCallState(
    val currentParticipant: ParticipantDetails,
    val visibleParticipants: List<ParticipantDetails>
)
