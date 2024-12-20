package com.growthday.extensions

import android.content.Context
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.R
import com.growthday.models.Challenge.Companion.MINUTES_IN_HOUR
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

fun Temporal.DateTime?.hasStartsInMessage(context: Context): String? {
    return this?.let {
        val meetupStartDateTime =
            OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
        val duration = ChronoUnit.MINUTES.between(OffsetDateTime.now(), meetupStartDateTime)

        if (duration > MINUTES_IN_HOUR || duration <= 0) return null

        return if (duration == MINUTES_IN_HOUR.toLong()) {
            context.resources.getQuantityString(
                R.plurals.starts_in_hours,
                1,
                1
            )
        } else {
            context.resources.getQuantityString(
                R.plurals.starts_in_minutes,
                duration.toInt(),
                duration
            )
        }
    }
}
