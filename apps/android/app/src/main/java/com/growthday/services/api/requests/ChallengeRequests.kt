package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.datastore.generated.model.ChallengeProgress
import com.growthday.services.api.GrowthDayAPI

suspend fun createChallengeProgress(challengeProgress: ChallengeProgress): ChallengeProgress? {
    val request = (ModelMutation.create(challengeProgress) as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<ChallengeProgress>()

    return GrowthDayAPI.mutate(request)
}
