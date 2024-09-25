package com.growthday.utils

import com.amplifyframework.core.model.temporal.Temporal
import java.time.Instant
import java.time.LocalDateTime
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale
import java.util.Date
import kotlin.math.abs
import kotlin.math.floor

object Formatters {
    fun howLongAgo(createdAt: Temporal.DateTime): String {
        val now = Instant.now()
        val createdAtFormatted = createdAt.toDate().toInstant()
        val timeInterval = abs(ChronoUnit.SECONDS.between(createdAtFormatted, now))

        return when {
            timeInterval < 60 -> "Just now"
            timeInterval < 3600 -> {
                val minutes = floor(timeInterval / 60.0).toInt()
                "$minutes minute${if (minutes > 1) "s" else ""} ago"
            }

            timeInterval < 86400 -> {
                val hours = floor(timeInterval / 3600.0).toInt()
                "$hours hour${if (hours > 1) "s" else ""} ago"
            }

            timeInterval < 604800 -> {
                val days = floor(timeInterval / 86400.0).toInt()
                "$days day${if (days > 1) "s" else ""} ago"
            }

            else -> {
                val weeks = floor(timeInterval / 604800.0).toInt()
                "$weeks week${if (weeks > 1) "s" else ""} ago"
            }
        }
    }

    fun nDaysAgoIsoString(daysAgo: Long): String {
        val now = LocalDateTime.now()
        // Convert to ZonedDateTime in the default timezone
        val zonedNow = now.atZone(ZoneId.systemDefault())
        // Truncate to the start of the day
        val startOfDay = zonedNow.toLocalDate().atStartOfDay(zonedNow.zone)
        // Subtract 30 days
        val thirtyDaysAgo = startOfDay.minusDays(daysAgo)
        // Convert to UTC
        val thirtyDaysAgoUTC = thirtyDaysAgo.withZoneSameInstant(ZoneOffset.UTC)
        // Convert to an ISO 8601 string
        val isoString = thirtyDaysAgoUTC.format(DateTimeFormatter.ISO_INSTANT)

        return isoString
    }

    fun Temporal.DateTime.extractYear(): String {
        val dateString = this.format()
        return dateString.substring(0, 4)
    }

    fun Temporal.DateTime?.toDayMonthYear(): String {
        return this?.let {
            val offsetDateTime = OffsetDateTime.parse(it.format())
            val formatter = DateTimeFormatter.ofPattern("d MMM yyyy")
            offsetDateTime.format(formatter)
        }.orEmpty()
    }

    fun formatMeetupTime(startTime: Temporal.DateTime?, durationMinutes: Int?): String {
        if (startTime != null && durationMinutes != null) {
            val startDateTime = ZonedDateTime.parse(startTime.format())
            val endDateTime = startDateTime.plusMinutes(durationMinutes.toLong())

            val dateFormatter = DateTimeFormatter.ofPattern("EEE, MMM d • h:mm a", Locale.US)
            val endFormatted = endDateTime.format(DateTimeFormatter.ofPattern("h:mm a", Locale.US))
            val startText = startDateTime.format(dateFormatter)
                .replace("AM", "am")
                .replace("PM", "pm")
            val endText = endFormatted
                .replace("AM", "am")
                .replace("PM", "pm")

            return "$startText - $endText PST"
        } else {
            return ""
        }
    }
    
    fun Date?.toYearMonthDay(): String {
        return this?.let {
            val offsetDateTime = it.toInstant().atZone(ZoneId.systemDefault()).toLocalDate()
            val formatter = DateTimeFormatter.ofPattern("d MMM yyyy")
            offsetDateTime.format(formatter)
        }.orEmpty()
    }
}
