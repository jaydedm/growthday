package com.growthday.utils

import kotlinx.datetime.Clock
import kotlinx.datetime.LocalDate
import kotlinx.datetime.TimeZone
import kotlinx.datetime.toLocalDateTime

fun getCurrentLocalDate(): LocalDate {
    val currentMoment = Clock.System.now()
    return currentMoment.toLocalDateTime(TimeZone.currentSystemDefault()).date
}
