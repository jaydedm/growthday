package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.EntityImage

sealed interface MeetupDetailsState {
    sealed interface Initial : MeetupDetailsState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val meetupTitle: String?,
        val meetupDescription: String,
        val meetupTime: String,
        val meetupCover: EntityImage?,
        val meetupRsvpCount: Int,
        val meetupShareUrl: String?,
        val hostAvatar: String,
        val hostName: String,
        val hasStarted: Boolean,
        val isHost: Boolean,
    ) : MeetupDetailsState
}
