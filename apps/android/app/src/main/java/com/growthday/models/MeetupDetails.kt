package com.growthday.models

data class MeetupDetails(
    val meetup: Meetup,
    val hasRsvp: Boolean = false,
)
