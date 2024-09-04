package com.growthday.models

import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.SocialProof

data class Challenge(
    val title: String,
    val description: String?,
    val slugId: String,
    val startTime: String?,
    val validUntil: String?,
    val rootSlugId: String?,
    val images: List<EntityImage>?,
    val children: ChallengeChildrenRelationship? = null,
)

data class ChallengeChildrenRelationship(
    val entities: List<ChallengeEntity>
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
    val days: Int
)
