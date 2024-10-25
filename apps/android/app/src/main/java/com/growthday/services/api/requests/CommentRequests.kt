package com.growthday.services.api.requests

import com.amplifyframework.api.aws.ApiGraphQLRequestOptions
import com.amplifyframework.api.aws.AppSyncGraphQLRequest
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.MutationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.model.ModelSubscription
import com.amplifyframework.core.model.ModelSchema
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentParentType
import com.amplifyframework.datastore.generated.model.CommentPinnedState
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.datastore.generated.model.CommentVisibility
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection
import java.time.Instant
import java.util.UUID

object CommentRequests {
    suspend fun create(content: String, parentId: String, parentType: CommentParentType): Comment? {
        val user = AuthSessionModel.getUser()
        val input = CreateCommentInput(
            content = content,
            createdAt = Temporal.DateTime(Instant.now().toString()).format(),
            id = UUID.randomUUID().toString(),
            parentId = parentId,
            parentType = parentType,
            visibility = CommentVisibility.VISIBLE,
            type = CommentType.COMMENT,
            owner = user.userId,
            threadId = parentId,
            pinnedState = CommentPinnedState.UNPINNED
        )

        val req = AppSyncGraphQLRequest.builder()
            .modelSchema(ModelSchema.fromModelClass(Comment::class.java))
            .modelClass(Comment::class.java)
            .operation(MutationType.CREATE)
            .requestOptions(ApiGraphQLRequestOptions())
            .responseType(Comment::class.java)
            .variable("input", "CreateCommentInput!", input)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .selectionSet(
                SelectionSet(
                    "",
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
                        SelectionSet(
                            "author",
                            hashSetOf(
                                SelectionSet("publicProfileId"),
                                SelectionSet("displayName"),
                                SelectionSet("owner"),
                                SelectionSet("bio"),
                                SelectionSet("createdAt"),
                                SelectionSet("updatedAt"),
                                SelectionSet(
                                    "profileImage",
                                    hashSetOf(
                                        SelectionSet("s3Key"),
                                        SelectionSet("height"),
                                        SelectionSet("width"),
                                    )
                                ),
                            ),
                        )
                    )
                )
            )
            .build<Comment>()
        return GrowthDayAPI.mutate(req)
    }

    suspend fun listCommentsByType(type: CommentType, parentId: String): List<Comment>? {
        val parentIdHash = ParentIdHash(parentId)
        val input = ModelCommentByTypeInput(beginsWith = parentIdHash)
        val req = GrowthDayAPI.buildBaseCustomListRequest<Comment>().newBuilder()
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
                                SelectionSet("owner"),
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
                                        SelectionSet("owner"),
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
            .build<PaginatedResult<Comment>>()

        return GrowthDayAPI.query(req)?.items?.toList()
    }

    fun onCreate(parentId: String): GraphQLRequest<Comment> {
        val filter = BeginsWithFilter(parentId)
        val input = CommentSubscriptionInput(filter)
        return (ModelSubscription.onCreate(Comment::class.java) as AppSyncGraphQLRequest).newBuilder()
            .variable("filter", "ModelSubscriptionCommentFilterInput", input)
            .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
            .selectionSet(
                SelectionSet(
                    "",
                    hashSetOf(
                        SelectionSet("id"),
                        SelectionSet("content"),
                        SelectionSet("owner"),
                        SelectionSet("createdAt"),
                        SelectionSet("updatedAt"),
                        SelectionSet("parentId"),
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
                                SelectionSet("owner"),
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
                )
            )
            .build()
    }
}

data class CommentSubscriptionInput(
    val threadId: BeginsWithFilter,
)

data class BeginsWithFilter(
    val beginsWith: String,
)

data class CreateCommentInput(
    val content: String,
    val parentId: String,
    val threadId: String,
    val createdAt: String,
    val id: String,
    val type: CommentType,
    val parentType: CommentParentType,
    val visibility: CommentVisibility,
    val owner: String,
    val pinnedState: CommentPinnedState,
)


data class ModelCommentByTypeInput(
    val beginsWith: ParentIdHash,
)

data class ParentIdHash(
    val parentId: String,
)
