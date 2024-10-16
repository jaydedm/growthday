package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.Meetup

sealed interface RSVPActionState {
    data object Idle : RSVPActionState
    data object Loading : RSVPActionState
    data object Error : RSVPActionState
    data class ShowGuidelines(val meetup: Meetup) : RSVPActionState
}
