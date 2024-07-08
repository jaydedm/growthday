package com.growthday.growthday.services.api.subscriptions

import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.datastore.generated.model.Comment

object CommentSubscriptions {
    fun onCreate(parentId: String): GraphQLRequest<Comment> {
        val filter = BeginsWithFilter(parentId)
        val input = CommentSubscriptionInput(filter)
        return (ModelSubscription.onCreate(Comment::class.java) as AppSyncGraphQLRequest).newBuilder()
            .variable("filter", "ModelSubscriptionCommentFilterInput", input)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .build()
    }
}

data class CommentSubscriptionInput(
    val parentId: BeginsWithFilter
)

data class BeginsWithFilter(
    val beginsWith: String
)
