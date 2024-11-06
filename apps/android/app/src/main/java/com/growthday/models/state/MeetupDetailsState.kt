package com.growthday.models.state

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.MeetupLiveState

sealed interface MeetupDetailsState {
    sealed interface Initial : MeetupDetailsState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetupTitle: String?,
        val meetupAgenda: String,
        val meetupDuration: Double?,
        val meetupStartTime: Temporal.DateTime?,
        val meetupCover: String?,
        val meetupShareUrl: String?,
        val hostAvatar: String,
        val hostName: String,
        val meetupLiveState: MeetupLiveState?,
        val isHost: Boolean,
        val rsvpState: MeetupRSVPState,
    ) : MeetupDetailsState
}

data class MeetupRSVPState(
    val count: Int = 0,
    val hasRSVP: Boolean? = null,
)

enum class MeetupAction {
    JOIN,
    START,
    RSVP,
    ENDED,
    PREVIEW,
}
