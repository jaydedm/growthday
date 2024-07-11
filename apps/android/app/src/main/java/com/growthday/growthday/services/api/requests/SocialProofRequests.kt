package com.growthday.growthday.services.api.requests

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.datastore.generated.model.SocialProof
import com.growthday.growthday.services.api.subscriptions.BeginsWithFilter

object SocialProofRequests {
    fun onUpdate(parentId: String): GraphQLRequest<SocialProof> {
        val filter = BeginsWithFilter(parentId)
        val input = SocialProofSubscriptionInput(filter)
        return (ModelSubscription.onUpdate(SocialProof::class.java) as AppSyncGraphQLRequest).newBuilder()
            .variable("filter", "ModelSubscriptionSocialProofFilterInput", input)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build()
    }
}

data class SocialProofSubscriptionInput(
    val parentId: BeginsWithFilter
)
