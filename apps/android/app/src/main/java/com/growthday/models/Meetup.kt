package com.growthday.models

import com.amplifyframework.core.model.LazyModelReference
import com.amplifyframework.core.model.Model
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.MeetupThumbnail
import com.amplifyframework.datastore.generated.model.UserProfile
import kotlinx.coroutines.runBlocking

data class Meetup(
    var agenda: String,
    var duration: Double,
    var liveState: MeetupLiveState,
    val slugId: String,
    var title: String,
    var visibility: EntityVisibility,
    var thumbnail: MeetupThumbnail?,
    var roomUrl: String?,
    var startTime: Temporal.DateTime? = null,
    private val _author: LazyModelReference<UserProfile>?,
    val author: UserProfile? = runBlocking { _author?.fetchModel() },
    var rsvpCount: Int?,
    var rsvps: List<Rsvp>?,
    var version: Int?,
    var hostReferralId: String?,
    ) : Model {
    fun getShareUrl(): String {
        val url = "https://app.growthday.com/meetups/$slugId"
        return if (!hostReferralId.isNullOrEmpty()) {
            "$url?via=$hostReferralId"
        } else {
            url
        }
    }
}

data class Rsvp(val owner: String)

