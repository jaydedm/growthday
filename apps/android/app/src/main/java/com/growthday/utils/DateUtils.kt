package com.growthday.utils

import com.amplifyframework.core.model.temporal.Temporal
import kotlinx.datetime.Clock
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.toLocalDateTime
import java.text.SimpleDateFormat
import java.time.Instant
import java.time.LocalDateTime
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.util.Calendar
import java.util.Date
import java.util.Locale

fun getCurrentLocalDate(): LocalDate {
    val currentMoment = Clock.System.now()
    return currentMoment.toLocalDateTime(TimeZone.currentSystemDefault()).date
}

fun isToday(startTime: Temporal.DateTime?): Boolean {
    val startTimeFormatted = Instant.parse(startTime?.format())
    val startLocalDateTime =
        LocalDateTime.ofInstant(startTimeFormatted, ZoneId.systemDefault()).toLocalDate()

    val currentDate = Calendar.getInstance().apply {
        timeZone = java.util.TimeZone.getDefault()
    }.let {
        LocalDateTime.ofInstant(it.toInstant(), ZoneId.systemDefault()).toLocalDate()
    }

    return startLocalDateTime == currentDate
}

fun remainingFormatTime(millis: Long): String =
    if (millis > 0) {
        val minutes = (millis / 1000) / 60
        val seconds = (millis / 1000) % 60
        String.format("%02d:%02d", minutes, seconds)
    } else {
        "00:00"
    }

fun isoTemporalDateTime(): Temporal.DateTime {
    val zonedDateTime = ZonedDateTime.now().withZoneSameInstant(ZoneId.of("UTC"))
    val formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSSX")
    val formattedDateTime = zonedDateTime.format(formatter)
    return Temporal.DateTime(formattedDateTime)
}

fun Calendar.formattedAsHMM(): String {
    val formatter = SimpleDateFormat("h:mm a", Locale.getDefault())
    return formatter.format(this.time)
}

val Temporal.DateTime.formattedAsDateAndTime: String
    get() {
        val formatter = SimpleDateFormat("E, MMM d • h:mm a", Locale.getDefault())
        return formatter.format(this.toFoundationDate())
    }

fun Temporal.DateTime.toFoundationDate(): Date {
    val formatter = DateTimeFormatter.ISO_OFFSET_DATE_TIME
    val offsetDateTime = OffsetDateTime.parse(this.format(), formatter)
    return Date.from(offsetDateTime.toInstant())
}

fun Date.toISOString(): String {
    return this.toInstant()
        .atOffset(ZoneOffset.UTC)
        .format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)
}

fun Date.formattedAsYYYYMMDD(): String {
    return toInstant()
        .atZone(ZoneId.systemDefault())
        .format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))
}

fun Date.formattedAsYYYYMM(): String {
    return toInstant()
        .atZone(ZoneId.systemDefault())
        .format(DateTimeFormatter.ofPattern("yyyy-MM"))
}

fun Calendar.isToday(date: Date?): Boolean {
    if (date == null) return false
    val today = Calendar.getInstance()
    val target = Calendar.getInstance().apply { time = date }
    return today.get(Calendar.YEAR) == target.get(Calendar.YEAR) &&
        today.get(Calendar.DAY_OF_YEAR) == target.get(Calendar.DAY_OF_YEAR)
}

fun Calendar.isSameDayAs(other: Calendar): Boolean {
    return this.get(Calendar.YEAR) == other.get(Calendar.YEAR) &&
        this.get(Calendar.DAY_OF_YEAR) == other.get(Calendar.DAY_OF_YEAR)
}

fun Calendar.isAfterDayOf(other: Calendar): Boolean {
    return when {
        this.get(Calendar.YEAR) != other.get(Calendar.YEAR) ->
            this.get(Calendar.YEAR) > other.get(Calendar.YEAR)

        else -> this.get(Calendar.DAY_OF_YEAR) > other.get(Calendar.DAY_OF_YEAR)
    }
}

fun Date.toTemporalDateTime(): Temporal.DateTime {
    val iso8601Format = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.getDefault())
    val formattedDate = iso8601Format.format(this)
    return Temporal.DateTime(formattedDate)
}

fun Date.formattedAsHMM(): String {
    val formatter = SimpleDateFormat("h:mm a", Locale.getDefault())
    return formatter.format(this)
}

/**
 * Gets an array of dates for the current week (Sunday through Saturday).
 * All dates are normalized to start of day.
 *
 * @return List<Date> containing 7 dates from Sunday to Saturday of current week
 */
fun getCurrentWeek(): List<Date> {
    val calendar = Calendar.getInstance().apply {
        firstDayOfWeek = Calendar.SUNDAY
        minimalDaysInFirstWeek = 1

        // Set to start of today
        time = Date()
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
    }

    // Roll back to Sunday of this week
    while (calendar.get(Calendar.DAY_OF_WEEK) != Calendar.SUNDAY) {
        calendar.add(Calendar.DAY_OF_MONTH, -1)
    }
    val sunday = calendar.time

    // Generate array of dates for the week starting from Sunday
    return (0..6).map { index ->
        Calendar.getInstance().apply {
            firstDayOfWeek = Calendar.SUNDAY
            time = sunday
            add(Calendar.DAY_OF_MONTH, index)
            // Ensure each date is at start of day
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.time
    }
}
