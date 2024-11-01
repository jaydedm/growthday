package com.growthday.utils

import com.amplifyframework.core.model.temporal.Temporal
import kotlinx.datetime.Clock
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.toLocalDateTime
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId
import java.util.Calendar

fun getCurrentLocalDate(): LocalDate {
    val currentMoment = Clock.System.now()
    return currentMoment.toLocalDateTime(TimeZone.currentSystemDefault()).date
}

fun isToday(startTime: Temporal.DateTime?): Boolean {
    val startTimeFormatted = Instant.parse(startTime?.format())
    val startLocalDateTime = LocalDateTime.ofInstant(startTimeFormatted, ZoneId.systemDefault()).toLocalDate()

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
