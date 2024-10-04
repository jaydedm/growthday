package com.growthday.models

import com.amplifyframework.datastore.generated.model.UserProfile

data class MeetupDetails(
    val meetup: Meetup,
    val rsvpCount: Int = 0,
    val userProfile: UserProfile? = null,
)
