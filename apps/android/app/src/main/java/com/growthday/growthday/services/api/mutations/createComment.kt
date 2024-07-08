package com.growthday.growthday.services.api.mutations

import aws.smithy.kotlin.runtime.time.Instant
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.model.ModelMutation
import com.amplifyframework.api.graphql.model.ModelQuery
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun createComment(content: String, parentId: String, parentType: CommentParentType): Comment? {
    val parentReq = (ModelQuery[Comment::class.java, parentId] as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .build<Comment>()
    val parent = GrowthDayAPI.query(parentReq)

    val comment = Comment.builder()
        .content(content)
        .createdAt(Temporal.DateTime(Instant.now().toString()))
        .type(CommentType.COMMENT)
        .parent(parent)
        .parentType(parentType)
        .build()
    val req = (ModelMutation.create(comment) as AppSyncGraphQLRequest).newBuilder()
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .selectionSet(
            SelectionSet("",
                hashSetOf(
                    SelectionSet("id"),
                    SelectionSet("content"),
                    SelectionSet("createdAt"),
                    SelectionSet("owner"),
                    SelectionSet("parentId"),
                    SelectionSet("parentType"),
                    SelectionSet("type"),
                    SelectionSet("updatedAt"),
                    SelectionSet("version"),
                    SelectionSet("visibility"),
                )
            )
        )
        .build<Comment>()
    return GrowthDayAPI.mutate(req)
}
