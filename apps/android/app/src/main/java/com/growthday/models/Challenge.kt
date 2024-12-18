package com.growthday.models

import android.content.Context
import android.net.Uri
import android.os.Bundle
import androidx.media3.common.MediaItem
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Asset
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.EntityVisibility
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.R
import com.growthday.extensions.ActionContext
import com.growthday.extensions.asMediaItem
import com.growthday.views.player.MediaPlayerUIState
import com.growthday.views.player.PlayerMode
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit

data class Challenge(
    val title: String?,
    val description: String?,
    val id: String,
    val startTime: Temporal.DateTime?,
    val validUntil: Temporal.DateTime?,
    val rootEntityId: String?,
    val images: List<EntityImage>?,
    val children: ChallengeChildrenRelationship? = null,
    val progress: ChallengeProgressModel? = null,
    val socialProof: SocialProof? = null
) {
    fun getShareUrl(): String = "https://app.growthday.com/learn/challenges/$id"

    fun hasLockedMessage(context: Context): String? {
        return startTime?.let {
            val currentDateTime = OffsetDateTime.now()
            val challengeStartDateTime =
                OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)

            val duration = ChronoUnit.MINUTES.between(currentDateTime, challengeStartDateTime)

            when {
                duration >= MINUTES_IN_WEEK -> {
                    val weeks = duration / MINUTES_IN_WEEK
                    context.resources.getQuantityString(
                        R.plurals.unlock_in_weeks,
                        weeks.toInt(),
                        weeks
                    )
                }

                duration >= MINUTES_IN_DAY -> {
                    val days = duration / MINUTES_IN_DAY
                    context.resources.getQuantityString(
                        R.plurals.unlock_in_days,
                        days.toInt(),
                        days
                    )
                }

                duration >= MINUTES_IN_HOUR -> {
                    val hours = duration / MINUTES_IN_HOUR
                    context.resources.getQuantityString(
                        R.plurals.unlock_in_hours,
                        hours.toInt(),
                        hours
                    )
                }

                duration > 0 -> {
                    context.resources.getQuantityString(
                        R.plurals.unlock_in_minutes,
                        duration.toInt(),
                        duration
                    )
                }

                else -> null
            }
        }
    }

    val isEvergreen: Boolean
        get() = validUntil?.let {
            val validUntilDateTime =
                OffsetDateTime.parse(it.format(), DateTimeFormatter.ISO_OFFSET_DATE_TIME)
            OffsetDateTime.now().isAfter(validUntilDateTime)
        } ?: false

    val days: List<ChallengeDayModel>
        get() = children?.entities?.sortedBy { it.order ?: 0 } ?: emptyList()

    companion object {
        const val MINUTES_IN_HOUR = 60
        const val MINUTES_IN_DAY = 60 * 24
        const val MINUTES_IN_WEEK = 60 * 24 * 7
    }
}

data class ChallengeChildrenRelationship(
    val entities: List<ChallengeDayModel>,
)

data class ChallengeDayModel(
    val title: String?,
    val id: String,
    val description: String?,
    val children: ChallengeTasksRelationship?,
    val order: Int? = null,
    val entityType: EntityType? = null,
    val rootEntityId: String? = null,
    val images: List<EntityImage>? = null,
    val visibility: EntityVisibility? = null,
    val assets: List<Asset>? = null,
) {
    val tasks: List<ChallengeTaskModel>
        get() = children?.entities?.sortedBy { it.order ?: 0 } ?: emptyList()
}

data class ChallengeTasksRelationship(
    val entities: List<ChallengeTaskModel>,
)

data class ChallengeTaskModel(
    val entityType: EntityType? = null,
    val description: String?,
    val order: Int? = null,
    val rootEntityId: String?,
    val id: String,
    val title: String?,
    val images: List<EntityImage>? = null,
    val visibility: EntityVisibility? = null,
    val assets: List<Asset>? = null,
    val completeTime: Temporal.DateTime? = null,
) {
    fun getShareUrl(): String = "https://app.growthday.com/learn/challenges/$id"

    fun act(context: ActionContext) {
        context.playerModel?.stop()
        MediaPlayerUIState.mode.postValue(PlayerMode.PortraitFull)
        MediaPlayerUIState.isVisible.postValue(true)
        getMediaItem()?.let {
            context.playerModel?.initialize()
            context.playerModel?.add(listOf(it))
        } ?: run {
            context.playerModel?.setError()
        }
    }

    fun getMediaItem(): MediaItem? {
        assets?.firstOrNull().let {
            val customMetadata = Bundle().apply {
                putString("parentId", rootEntityId)
                putString("entityType", entityType?.name)
                putString("assetType", it?.assetType?.name)
                putString("shareUrl", getShareUrl())
            }

            val metadata = androidx.media3.common.MediaMetadata.Builder()
                .setTitle(title)
                .setArtist(" ")
                .setTrackNumber(order ?: 0)
                .setExtras(customMetadata)
                .setArtworkUri(Uri.parse(images?.firstOrNull()?.url ?: ""))
                .setDescription(description)
                .build()

            val mediaItem = it?.asMediaItem()?.buildUpon()
                ?.setMediaId(id)
                ?.setMediaMetadata(metadata)
                ?.build()
            return mediaItem
        }
    }
}

data class ChallengeWithProof(
    val challenge: Challenge,
    val socialProof: SocialProof?,
    val days: Int,
)

data class ChallengeProgressModel(
    val id: String,
    val entityId: String,
    val startTime: Temporal.DateTime,
    val endTime: Temporal.DateTime,
    val coinsEarned: Int,
    val children: List<ChallengeDayProgressModel>,
    val owner: String,
)

data class ChallengeDayProgressModel(
    val id: String,
    val startTime: Temporal.DateTime,
    val completeTime: Temporal.DateTime?,
    val entityId: String,
    val coinsEarned: Int,
    val children: List<ChallengeTaskProgressModel>,
)

data class ChallengeTaskProgressModel(
    val id: String,
    val entityId: String,
    val completeTime: Temporal.DateTime?,
    val coinsEarned: Int,
)

data class DayStatus(
    val day: ChallengeDayModel,
    val isEnabled: Boolean,
    val totalTasks: Int,
    val completedTasks: Int,
    val nextDayRestrictionMessage: String? = null,
    val isDayCompleted: Boolean,
)
