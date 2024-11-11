package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CommentLike
import com.google.common.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI

suspend fun listCommentLikeByCommentIdAndUserProfileId(
    commentId: String,
): List<CommentLike>? {
    val userId = AuthSessionModel.getUser().userId
    val operationName = "listCommentLikeByCommentIdAndUserProfileId"
    val document = """
       query ListCommentLikeByCommentIdAndUserProfileId(${'$'}commentId: ID!, ${'$'}userProfileId: ModelIDKeyConditionInput) {
            $operationName(commentId: ${'$'}commentId, userProfileId: ${'$'}userProfileId) {
                items {
                    userProfileId
                    threadId
                    commentId
                    id
                    userProfile {
                        publicProfileId
                        displayName
                    }
                }
            }
        }
    """.trimIndent()

    val variables = mapOf(
        "commentId" to commentId,
        "userProfileId" to mapOf("eq" to userId)
    )

    val request = SimpleGraphQLRequest<ListCommentLikeResponse>(
        document,
        variables,
        object : TypeToken<ListCommentLikeResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.listCommentLikeByCommentIdAndUserProfileId?.items
}

data class ListCommentLikeResponse(
    val listCommentLikeByCommentIdAndUserProfileId: CommentLikeItems?
)

data class CommentLikeItems(
    val items: List<CommentLike>?
)

suspend fun createCommentLike(
    commentId: String,
    threadId: String,
): CommentLike? {
    val userId = AuthSessionModel.getUser().userId
    val operationName = "createCommentLike"
    val document = """
        mutation CreateCommentLike(${'$'}input: CreateCommentLikeInput!) {
            $operationName(input: ${'$'}input) {
                id
                commentId
                threadId
                userProfileId
                createdAt
                updatedAt
                owner
            }
        }
    """.trimIndent()

    val input = mapOf(
        "userProfileId" to userId,
        "commentId" to commentId,
        "threadId" to threadId,
    )

    val request = SimpleGraphQLRequest<CreateCommentLikeResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<CreateCommentLikeResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.createCommentLike
}

suspend fun deleteCommentLike(
    id: String,
): CommentLike? {
    val operationName = "deleteCommentLike"
    val document = """
        mutation DeleteCommentLike(${'$'}input: DeleteCommentLikeInput!) {
            $operationName(input: ${'$'}input) {
                commentId
                threadId
                userProfileId
                createdAt
                updatedAt
                owner
            }
        }
    """.trimIndent()

    val input = mapOf("input" to mapOf("id" to id))

    val request = SimpleGraphQLRequest<DeleteCommentLikeResponse>(
        document,
        input,
        object : TypeToken<DeleteCommentLikeResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.deleteCommentLike
}

data class DeleteCommentLikeResponse(
    val deleteCommentLike: CommentLike,
)

data class CreateCommentLikeResponse(
    val createCommentLike: CommentLike,
)
