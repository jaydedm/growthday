package com.growthday.extensions

import android.content.Context
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.LoadedModelReference
import com.amplifyframework.core.model.ModelReference
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Meetup
import com.amplifyframework.datastore.generated.model.MeetupLiveState
import com.amplifyframework.datastore.generated.model.UserProfile
import com.growthday.R
import com.growthday.models.Challenge.Companion.MINUTES_IN_DAY
import com.growthday.models.Challenge.Companion.MINUTES_IN_HOUR
import com.growthday.models.Challenge.Companion.MINUTES_IN_WEEK
import com.growthday.styles.DayBreak
import com.growthday.styles.Error400
import com.growthday.utils.isToday
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

fun Meetup.getDateColor() = when {
    liveState == MeetupLiveState.LIVE -> Error400
    isToday(startTime) -> DayBreak
    else -> null
}

fun Meetup.getShareUrl(): String = "https://app.growthday.com/meetups/$slugId"

fun Meetup.getOwner() = (author as? LoadedModelReference)?.value?.owner

fun Meetup.getProfileId() = (author as? LoadedModelReference)?.value?.publicProfileId

fun Meetup.getDisplayName() = (author as? LoadedModelReference)?.value?.displayName

fun Meetup.hasRsvp(publicProfileId: String?): Boolean =
    getRsvpList()?.any { event ->
        getProfile(event.userProfile)?.publicProfileId == publicProfileId
    } ?: false

private fun Meetup.getRsvpList() = (rsvps as? LoadedModelList)?.items

private fun getProfile(event: ModelReference<UserProfile>) =
    (event as? LoadedModelReference<UserProfile>)?.value

fun Meetup.getProfileImage() = (author as? LoadedModelReference)?.value?.profileImage?.url

fun Temporal.DateTime?.hasStartsInMessage(context: Context): String? {
    return this?.let {
        val meetupStartDateTime = OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
        val duration = ChronoUnit.MINUTES.between(OffsetDateTime.now(), meetupStartDateTime)

        when {
            duration >= MINUTES_IN_WEEK -> {
                val weeks = duration / MINUTES_IN_WEEK
                context.resources.getQuantityString(
                    R.plurals.starts_in_weeks,
                    weeks.toInt(),
                    weeks
                )
            }

            duration >= MINUTES_IN_DAY -> {
                val days = duration / MINUTES_IN_DAY
                context.resources.getQuantityString(
                    R.plurals.starts_in_days,
                    days.toInt(),
                    days
                )
            }

            duration >= MINUTES_IN_HOUR -> {
                val hours = duration / MINUTES_IN_HOUR
                context.resources.getQuantityString(
                    R.plurals.starts_in_hours,
                    hours.toInt(),
                    hours
                )
            }

            duration > 0 -> {
                context.resources.getQuantityString(
                    R.plurals.starts_in_minutes,
                    duration.toInt(),
                    duration
                )
            }

            else -> null
        }
    }
}
