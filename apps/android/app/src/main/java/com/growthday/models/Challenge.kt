package com.growthday.models

import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.SocialProof
import java.time.OffsetDateTime
import java.time.temporal.ChronoUnit

data class Challenge(
    val title: String?,
    val description: String?,
    val slugId: String,
    val startTime: Temporal.DateTime?,
    val validUntil: Temporal.DateTime?,
    val rootSlugId: String?,
    val images: List<EntityImage>?,
    val children: ChallengeChildrenRelationship? = null,
) {
    fun getShareUrl(): String = "https://app.growthday.com/learn/challenges/$slugId"

    fun hasUnlockedMessage(): String? {
        return startTime?.let {
            val currentDateTime = OffsetDateTime.now()
            val challengeStartDateTime = OffsetDateTime.parse(it.format())

            val duration = ChronoUnit.MINUTES.between(currentDateTime, challengeStartDateTime)

            when {
                duration >= 60 * 24 * 7 -> "Unlocks in ${duration / (60 * 24 * 7)} weeks"
                duration >= 60 * 24 -> "Unlocks in ${duration / (60 * 24)} days"
                duration >= 60 -> "Unlocks in ${duration / 60} hours"
                duration > 0 -> "Unlocks in $duration minutes"
                else -> null
            }
        }
    }
}

data class ChallengeChildrenRelationship(
    val entities: List<ChallengeEntity>,
)

data class ChallengeEntity(
    val title: String?,
    val slugId: String,
    val description: String?,
    val children: ChallengeChildrenRelationship?,
)

data class ChallengeWithProof(
    val challenge: Challenge,
    val socialProof: SocialProof?,
    val days: Int,
)
