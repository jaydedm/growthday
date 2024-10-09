package com.growthday.models

import android.content.Context
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.AssetType
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityLiveState
import com.growthday.R
import com.growthday.models.Challenge.Companion.MINUTES_IN_DAY
import com.growthday.models.Challenge.Companion.MINUTES_IN_HOUR
import com.growthday.models.Challenge.Companion.MINUTES_IN_WEEK
import com.growthday.styles.DayBreak
import com.growthday.styles.Error400
import com.growthday.utils.isToday
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

data class Meetup(
    val title: String?,
    val description: String?,
    val slugId: String,
    val startTime: Temporal.DateTime?,
    val duration: Int?,
    val images: List<EntityImage>?,
    val authorPublicProfileId: String,
    val liveState: EntityLiveState?,
    val assets: List<Asset>? = null,
) {
    fun getLiveRoomUrl() = this.assets?.find { it.assetType == AssetType.LIVE_ROOM_URL }?.locator

    fun getImageUrl(): String? = images?.firstOrNull()?.url

    fun getDateColor() = when {
        liveState == EntityLiveState.LIVE -> Error400
        isToday(startTime) -> DayBreak
        else -> null
    }

    fun getShareUrl(): String = "https://app.growthday.com/meetups/$slugId"
}

fun Temporal.DateTime?.hasStartsInMessage(context: Context): String? {
    return this?.let {
        val meetupStartDateTime = OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
        val duration = ChronoUnit.MINUTES.between(OffsetDateTime.now(), meetupStartDateTime)

        when {
            duration >= MINUTES_IN_WEEK -> {
                val weeks = duration / MINUTES_IN_WEEK
                context.resources.getQuantityString(
                    R.plurals.starts_in_weeks,
                    weeks.toInt(),
                    weeks
                )
            }

            duration >= MINUTES_IN_DAY -> {
                val days = duration / MINUTES_IN_DAY
                context.resources.getQuantityString(
                    R.plurals.starts_in_days,
                    days.toInt(),
                    days
                )
            }

            duration >= MINUTES_IN_HOUR -> {
                val hours = duration / MINUTES_IN_HOUR
                context.resources.getQuantityString(
                    R.plurals.starts_in_hours,
                    hours.toInt(),
                    hours
                )
            }

            duration > 0 -> {
                context.resources.getQuantityString(
                    R.plurals.starts_in_minutes,
                    duration.toInt(),
                    duration
                )
            }

            else -> null
        }
    }
}
