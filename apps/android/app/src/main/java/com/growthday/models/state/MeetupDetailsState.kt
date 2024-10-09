package com.growthday.models.state

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityLiveState

sealed interface MeetupDetailsState {
    sealed interface Initial : MeetupDetailsState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetupTitle: String?,
        val meetupDescription: String,
        val meetupDuration: Int?,
        val meetupStartTime: Temporal.DateTime?,
        val meetupCover: EntityImage?,
        val meetupShareUrl: String?,
        val hostAvatar: String,
        val hostName: String,
        val meetupLiveState: EntityLiveState?,
        val isHost: Boolean,
        val rsvpState: RSVPState,
    ) : MeetupDetailsState
}

data class RSVPState(
    val meetupRSVPCount: Int = 0,
    val hasRSVP: Boolean? = null
)

enum class MeetupAction {
    JOIN,
    START,
    RSVP,
    ENDED,
    PREVIEW,
}
