package com.growthday.extensions

import kotlinx.datetime.DayOfWeek

fun DayOfWeek.abbreviation(): String {
    return when (this) {
        DayOfWeek.SUNDAY -> "Su"
        DayOfWeek.MONDAY -> "Mo"
        DayOfWeek.TUESDAY -> "Tu"
        DayOfWeek.WEDNESDAY -> "W"
        DayOfWeek.THURSDAY -> "Th"
        DayOfWeek.FRIDAY -> "F"
        DayOfWeek.SATURDAY -> "Sa"
    }
}
