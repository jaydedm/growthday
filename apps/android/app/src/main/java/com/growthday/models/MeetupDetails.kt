package com.growthday.models

import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.UserProfile

data class MeetupDetails(
    val meetup: Meetup,
    val rsvpCount: Int? = null,
    val hasRsvp: Boolean = false,
    val userProfile: UserProfile? = null,
)
