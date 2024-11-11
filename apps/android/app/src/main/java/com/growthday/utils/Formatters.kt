package com.growthday.utils

import android.content.Context
import com.amplifyframework.core.model.temporal.Temporal
import com.growthday.R
import java.time.Instant
import java.time.LocalDateTime
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale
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

    fun formatEventTime(context: Context, startTime: Temporal.DateTime?, durationMinutes: Double?): String {
        if (startTime != null && durationMinutes != null) {
            val startDateTime = ZonedDateTime.parse(startTime.format())
            val endDateTime = startDateTime.plusMinutes(durationMinutes.toLong())

            val today = ZonedDateTime.now().toLocalDate()
            val eventDay = startDateTime.toLocalDate()

            val timeFormatter = DateTimeFormatter.ofPattern("h:mm a", Locale.getDefault())

            return if (today.isEqual(eventDay)) {
                val startText = startDateTime.format(timeFormatter).replace("AM", "am").replace("PM", "pm")
                val endText = endDateTime.format(timeFormatter).replace("AM", "am").replace("PM", "pm")
                context.getString(R.string.today_date, startText, endText)
            } else {
                val dateFormatter = DateTimeFormatter.ofPattern("EEE, MMM d • h:mm a", Locale.US)
                val startText = startDateTime.format(dateFormatter).replace("AM", "am").replace("PM", "pm")
                val endText = endDateTime.format(timeFormatter).replace("AM", "am").replace("PM", "pm")
                "$startText - $endText"
            }
        } else {
            return ""
        }
    }

    fun formatViewerCount(value: Int): String {
        val number = value.toDouble()
        return when {
            number >= 1_000_000 -> "${(number / 1_000_000).formatToOneDecimal()}M"
            number >= 1_000 -> "${(number / 1_000).formatToOneDecimal()}k"
            else -> "$value"
        }
    }

    private fun Double.formatToOneDecimal() = String.format("%.1f", this, Locale.getDefault())
}
