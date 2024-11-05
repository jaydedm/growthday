package com.growthday.models.state

data class EventRSVPState(
    val eventId: String,
    var isRSVPed: Boolean = false,
    var isRSVPLoading: Boolean = false
)
