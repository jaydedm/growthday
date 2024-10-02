package com.growthday.models.state

import com.growthday.models.Meetup
import com.growthday.services.api.FetchStatus

data class MeetupCallState(
    val meetup: Meetup? = null,
    val status: FetchStatus,
)
