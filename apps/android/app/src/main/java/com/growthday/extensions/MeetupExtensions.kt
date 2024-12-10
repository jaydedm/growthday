package com.growthday.extensions

import android.content.Context
import com.amplifyframework.core.model.LazyModelList
import com.amplifyframework.core.model.LoadedModelList
import com.amplifyframework.core.model.ModelList
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EventRsvp
import com.growthday.R
import com.growthday.models.Challenge.Companion.MINUTES_IN_DAY
import com.growthday.models.Challenge.Companion.MINUTES_IN_HOUR
import com.growthday.models.Challenge.Companion.MINUTES_IN_WEEK
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

suspend fun getRsvpList(rsvps: ModelList<EventRsvp>?): List<EventRsvp> {
    return when (rsvps) {
        is LazyModelList -> {
            rsvps.fetchPage().items
        }

        is LoadedModelList -> {
            rsvps.items
        }

        null -> emptyList()
    }
}

fun Temporal.DateTime?.hasStartsInMessage(context: Context): String? {
    return this?.let {
        val meetupStartDateTime =
            OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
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
