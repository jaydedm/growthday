package com.growthday.growthday.extensions

import java.util.concurrent.TimeUnit

/**
 * Converts a duration in milliseconds to a formatted string in hours, minutes, and seconds.
 *
 * This method takes a duration in milliseconds and converts it to a string formatted as "HH:MM:SS"
 * or "MM:SS" if the duration is less than one hour. If the duration is zero, it returns "00:00".
 *
 * @receiver The duration in milliseconds.
 * @return A formatted string representing the duration in hours, minutes, and seconds.
 */
fun Long.toHourMinSecString(): String {
    return if (this == 0L) {
        "00:00"
    } else {
        val hours = TimeUnit.MILLISECONDS.toHours(this)
        val minutes = TimeUnit.MILLISECONDS.toMinutes(this) - TimeUnit.HOURS.toMinutes(hours)
        val seconds = TimeUnit.MILLISECONDS.toSeconds(this) - TimeUnit.MINUTES.toSeconds(
            TimeUnit.MILLISECONDS.toMinutes(this)
        )

        if (hours > 0) {
            String.format("%02d:%02d:%02d", hours, minutes, seconds)
        } else {
            String.format("%02d:%02d", minutes, seconds)
        }
    }
}
