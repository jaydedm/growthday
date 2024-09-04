package com.growthday.models.state

import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.models.Challenge

data class ChallengeDetails(
    val challenge: Challenge,
    val socialProof: SocialProof?,
    val days: Int,
    val totalTasks: Int,
    val imageUrl: String,
)
