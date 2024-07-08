package com.growthday.growthday.utils

import com.amplifyframework.core.model.temporal.Temporal
import java.time.Instant
import java.time.temporal.ChronoUnit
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
}
