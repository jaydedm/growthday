package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Meetup
import com.growthday.models.ParticipantDetails

sealed interface DailyCallState {
    sealed interface Initial : DailyCallState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetup: Meetup? = null,
        val displayName: String?,
        val participantsState: ParticipantsState,
        val settingsState: SettingsState,
        val isHost: Boolean,
    ) : DailyCallState
}

data class ParticipantsState(
    val currentParticipant: ParticipantDetails,
    val visibleParticipants: List<ParticipantDetails>,
    val allParticipants: List<ParticipantDetails>,
)

data class SettingsState(
    val isCamOn: Boolean = true,
    val isMicOn: Boolean = true,
    val isHostLeaving: Boolean = false
)
