package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CommentPinnedState
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.datastore.generated.model.CommentVisibility
import com.google.common.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.models.CommentItem
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection

suspend fun createComment(
    content: String,
    parentId: String,
    threadId: String,
): CommentItem? {
    val owner = AuthSessionModel.getUser().userId
    val operationName = "createComment"
    val document = """
        mutation CreateComment(${'$'}input: CreateCommentInput!) {
            $operationName(input: ${'$'}input) {
                id
                content
                owner
                createdAt
                updatedAt
                threadId
                parentId
                parentType
                type
                likesCount
                commentsCount
                version
                visibility
                pinnedState
                author {
                    displayName
                    publicProfileId
                    profileImage {
                        cdnId
                        url
                    }
                }
                images {
                  url
                  cdnId
                  width
                  height
                }
            }
        }
    """.trimIndent()

    val input = mapOf(
        "content" to content,
        "parentId" to parentId,
        "threadId" to threadId,
        "owner" to owner,
        "visibility" to CommentVisibility.VISIBLE.name,
        "type" to CommentType.COMMENT.name,
        "pinnedState" to CommentPinnedState.UNPINNED.name
    )

    val request = SimpleGraphQLRequest<CreateCommentResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<CreateCommentResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.createComment
}

data class CreateCommentResponse(
    val createComment: CommentItem,
)

suspend fun listCommentsByType(type: CommentType, parentId: String): List<CommentItem>? {
    val parentIdHash = ParentIdHash(parentId)
    val input = ModelCommentByTypeInput(beginsWith = parentIdHash)
    val req = GrowthDayAPI.buildBaseCustomListRequest<CommentItem>().newBuilder()
        .operation(CustomQueryOperation.LIST_COMMENT_BY_TYPE)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("type", "CommentType!", type)
        .variable("parentIdCreatedAt", "ModelCommentByTypeCompositeKeyConditionInput", input)
        .variable("sortDirection", "ModelSortDirection", ModelSortDirection.ASC)
        .selectionSet(
            SelectionSet(
                "",
                hashSetOf(
                    SelectionSet("nextToken"),
                    SelectionSet(
                        "items", hashSetOf(
                            SelectionSet("id"),
                            SelectionSet("content"),
                            SelectionSet("createdAt"),
                            SelectionSet("updatedAt"),
                            SelectionSet("threadId"),
                            SelectionSet("parentId"),
                            SelectionSet("parentType"),
                            SelectionSet("type"),
                            SelectionSet("likesCount"),
                            SelectionSet("commentsCount"),
                            SelectionSet("version"),
                            SelectionSet("visibility"),
                            SelectionSet("pinnedState"),
                            SelectionSet(
                                "author",
                                hashSetOf(
                                    SelectionSet("publicProfileId"),
                                    SelectionSet("displayName"),
                                    SelectionSet(
                                        "profileImage",
                                        hashSetOf(
                                            SelectionSet("url"),
                                            SelectionSet("cdnId"),
                                            SelectionSet("height"),
                                            SelectionSet("width"),
                                        )
                                    ),
                                ),
                            ),
                            SelectionSet(
                                "images",
                                hashSetOf(
                                    SelectionSet("url"),
                                    SelectionSet("cdnId"),
                                    SelectionSet("width"),
                                    SelectionSet("height"),
                                ),
                            )
                        )
                    ),
                )
            )
        )
        .build<PaginatedResult<CommentItem>>()

    return GrowthDayAPI.query(req)?.items?.toList()
}

fun onCreateSubscription(parentId: String): SimpleGraphQLRequest<CommentItem> {
    val operationName = "onCreateComment"
    val document = """
            subscription OnCreateComment(${'$'}threadId: String!) {
                $operationName(filter: {threadId: {eq: ${'$'}threadId}}) {
                    id
                    content
                    author {
                        publicProfileId
                        displayName
                        profileImage {
                            cdnId
                            url
                        }
                    }
                    images {
                        url
                        cdnId
                        width
                        height
                    }
                    createdAt
                    updatedAt
                    threadId
                    parentId
                    parentType
                    type
                    likesCount
                    commentsCount
                    version
                    visibility
                    pinnedState
                }
            }
        """.trimIndent()

    return SimpleGraphQLRequest<CommentItem>(
        document,
        mapOf("threadId" to parentId),
        object : TypeToken<CommentItem>() {}.type,
        GsonVariablesSerializer()
    )
}

data class ModelCommentByTypeInput(
    val beginsWith: ParentIdHash,
)

data class ParentIdHash(
    val parentId: String,
)
