package com.growthday.models.state

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.growthday.models.Event

sealed interface EventDetailsState {
    sealed interface Initial : EventDetailsState {
        data object Loading : Initial
        data object Error : Initial
    }

    data class Data(
        val eventTitle: String?,
        val eventOverview: String,
        val eventDuration: Double?,
        val eventStartTime: Temporal.DateTime?,
        val eventCover: String?,
        val eventShareUrl: String?,
        val eventLiveState: EntityLiveState?,
        val eventRSVP: Boolean,
        val event: Event?
    ) : EventDetailsState
}

enum class EventAction {
    JOIN_DISABLE,
    JOIN_ENABLED,
    WATCH,
    REDIRECT,
    RSVP,
    ENDED,
}
