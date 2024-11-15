package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.CdnImage
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentType
import com.google.common.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.models.CommentItem
import com.growthday.models.ImageInput
import com.growthday.services.api.GrowthDayAPI

suspend fun createComment(
    content: String,
    parentId: String,
    threadId: String,
    imageInputs: List<ImageInput>,
    parentType: CommentParentType,
    commentType: CommentType,
): CommentItem? {
    val owner = AuthSessionModel.getUser().userId
    val operationName = "createComment"
    val document = """
        mutation CreateComment(${'$'}content: String!, ${'$'}parentId: ID!, ${'$'}threadId: String!, ${'$'}owner: String, ${'$'}images: [CdnImageInput], ${'$'}parentType: CommentParentType, ${'$'}type: CommentType) {
            $operationName(input: {content: ${'$'}content, parentId: ${'$'}parentId, threadId: ${'$'}threadId, owner: ${'$'}owner, visibility: VISIBLE, pinnedState: UNPINNED, images: ${'$'}images, parentType: ${'$'}parentType, type: ${'$'}type}) {
                id
                content
                author {
                    publicProfileId
                    displayName
                    profileImage {
                        height
                        width
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
                images {
                    url
                    cdnId
                    width
                    height
                }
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
            }
        }
    """.trimIndent()

    val imageInputDictionaries = imageInputs.map { imageInput ->
        mapOf(
            "cdnId" to imageInput.cdnId,
            "url" to imageInput.url,
            "width" to imageInput.width,
            "height" to imageInput.height
        )
    }

    val variables = mapOf(
        "content" to content,
        "parentId" to parentId,
        "threadId" to threadId,
        "owner" to owner,
        "images" to imageInputDictionaries,
        "parentType" to parentType.name,
        "type" to commentType.name
    )

    val request = SimpleGraphQLRequest<CreateCommentResponse>(
        document,
        variables,
        object : TypeToken<CreateCommentResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.createComment
}

suspend fun updateComment(
    id: String,
    content: String,
    imageInputs: List<CdnImage?>?,
): CommentItem? {
    val operationName = "updateComment"
    val document = """
        mutation UpdateComment(${'$'}input: UpdateCommentInput!) {
            $operationName(input: ${'$'}input) {
                id
                content
                author {
                    owner
                    publicProfileId
                    displayName
                    profileImage {
                        height
                        width
                        cdnId
                        url
                    }
                    badges {
                        chpc
                        growthday
                        ultra
                    }
                }
                images {
                    url
                    cdnId
                    width
                    height
                }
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
            }
        }
    """.trimIndent()

    val imageInputDictionaries = imageInputs?.mapNotNull { imageInput ->
        imageInput?.let {
            mapOf(
                "cdnId" to it.cdnId,
                "url" to it.url,
                "width" to it.width,
                "height" to it.height
            )
        }
    } ?: emptyList()

    val input = mapOf(
        "id" to id,
        "content" to content,
        "images" to imageInputDictionaries
    )

    val request = SimpleGraphQLRequest<UpdateCommentResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<UpdateCommentResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.updateComment
}

suspend fun deleteCommentById(id: String): CommentItem? {
    val operationName = "deleteComment"
    val document = """
        mutation DeleteComment(${'$'}input: DeleteCommentInput!) {
            $operationName(input: ${'$'}input) {
                id
            }
        }
    """.trimIndent()

    val input = mapOf("id" to id)

    val request = SimpleGraphQLRequest<DeleteCommentResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<DeleteCommentResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.deleteComment
}

data class DeleteCommentResponse(
    val deleteComment: CommentItem,
)

data class UpdateCommentResponse(
    val updateComment: CommentItem,
)

data class CreateCommentResponse(
    val createComment: CommentItem,
)

suspend fun listCommentsForEntity(
    parentId: String,
    threadId: String,
    sortDirection: String = "DESC",
    limit: Int? = 25,
    nextToken: String? = null,
): ListCommentByType? {
    val operationName = "listCommentByThreadIdAndParentIdAndCreatedAt"
    val document = """
        query ListCommentsByType(${'$'}parentId: ID!, ${'$'}threadId: String!, ${'$'}sortDirection: ModelSortDirection, ${'$'}limit: Int, ${'$'}nextToken: String) {
            $operationName(
                threadId: ${'$'}threadId,
                parentIdCreatedAt: {beginsWith: {parentId: ${'$'}parentId, createdAt: ""}}
                sortDirection: ${'$'}sortDirection,
                limit: ${'$'}limit,
                nextToken: ${'$'}nextToken
            ) {
                items {
                   id
                   content
                   author {
                     owner
                     publicProfileId
                     displayName
                     profileImage {
                       height
                       width
                       cdnId
                       url
                     }
                     badges {
                        chpc
                        growthday
                        ultra
                    }
                   }
                   images {
                     url
                     cdnId
                     width
                     height
                   }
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
                   }
                nextToken
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "parentId" to parentId,
        "threadId" to threadId,
        "sortDirection" to sortDirection,
        "limit" to limit,
    )

    if (!nextToken.isNullOrEmpty()) {
        variables["nextToken"] = nextToken
    }

    val request = SimpleGraphQLRequest<ListCommentResponse>(
        document,
        variables,
        object : TypeToken<ListCommentResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.listCommentByThreadIdAndParentIdAndCreatedAt
}

data class ListCommentResponse(
    val listCommentByThreadIdAndParentIdAndCreatedAt: ListCommentByType,
)

data class ListCommentByType(
    val items: List<CommentItem>,
    val nextToken: String?,
)

fun onCreateSubscription(threadId: String): SimpleGraphQLRequest<CommentItem> {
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
                        badges {
                            chpc
                            growthday
                            ultra
                        }
                    }
                    images {
                        url
                        cdnId
                        width
                        height
                    }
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
                }
            }
        """.trimIndent()

    return SimpleGraphQLRequest<CommentItem>(
        document,
        mapOf("threadId" to threadId),
        object : TypeToken<CommentItem>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onCommentUpdateSubscription(threadId: String): SimpleGraphQLRequest<CommentItem> {
    val operationName = "onUpdateComment"
    val document = """
            subscription OnUpdateComment(${'$'}threadId: String!) {
                $operationName(filter: {threadId: {eq: ${'$'}threadId}}) {
                    id
                    content
                    author {
                       owner
                       publicProfileId
                       displayName
                       profileImage {
                           height
                           width
                           cdnId
                           url
                       }
                       badges {
                            chpc
                            growthday
                            ultra
                        }
                    }
                    images {
                        url
                        cdnId
                        width
                        height
                    }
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
                }
            }
        """.trimIndent()

    return SimpleGraphQLRequest<CommentItem>(
        document,
        mapOf("threadId" to threadId),
        object : TypeToken<CommentItem>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onCommentDeleteSubscription(threadId: String): SimpleGraphQLRequest<CommentItem> {
    val operationName = "onDeleteComment"
    val document = """
            subscription OnDeleteComment(${'$'}threadId: String!) {
                $operationName(filter: {threadId: {eq: ${'$'}threadId}}) {
                    id
                    content
                    author {
                       owner
                       publicProfileId
                       displayName
                       profileImage {
                           height
                           width
                           cdnId
                           url
                       }
                       badges {
                            chpc
                            growthday
                            ultra
                        }
                    }
                    images {
                        url
                        cdnId
                        width
                        height
                    }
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
                }
            }
        """.trimIndent()

    return SimpleGraphQLRequest<CommentItem>(
        document,
        mapOf("threadId" to threadId),
        object : TypeToken<CommentItem>() {}.type,
        GsonVariablesSerializer()
    )
}

fun onCommentUpdateSubscriptionById(id: String): SimpleGraphQLRequest<CommentItem> {
    val operationName = "onUpdateComment"
    val document = """
            subscription OnUpdateComment(${'$'}id: ID!) {
                $operationName(filter: {id: {eq: ${'$'}id}}) {
                    id
                    content
                    images {
                        url
                        cdnId
                        width
                        height
                    }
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
                }
            }
        """.trimIndent()

    return SimpleGraphQLRequest<CommentItem>(
        document,
        mapOf("id" to id),
        object : TypeToken<CommentItem>() {}.type,
        GsonVariablesSerializer()
    )
}
