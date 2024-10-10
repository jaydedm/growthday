package com.growthday.extensions

import java.time.LocalTime

fun LocalTime.timeOfDay(): TimeOfDay {
    return when (this) {
        in LocalTime.of(5, 0)..LocalTime.of(11, 59) -> TimeOfDay.MORNING
        in LocalTime.of(12, 0)..LocalTime.of(16, 59) -> TimeOfDay.AFTERNOON
        else -> TimeOfDay.EVENING
    }
}

enum class TimeOfDay {
    MORNING,
    AFTERNOON,
    EVENING
}
