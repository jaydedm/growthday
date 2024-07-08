package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.core.model.query.predicate.BeginsWithQueryOperator
import com.amplifyframework.core.model.temporal.Temporal
import com.amplifyframework.datastore.generated.model.Comment
import com.amplifyframework.datastore.generated.model.CommentType
import com.amplifyframework.datastore.generated.model.EntityImage
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.RecentlyPlayedChild
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI
import com.growthday.growthday.services.api.ModelSortDirection

suspend fun listCommentsByType(type: CommentType, parentId: String): List<Comment>? {
    val parentIdHash = ParentIdHash(parentId)
    val input = ModelCommentByTypeInput(beginsWith = parentIdHash)
    val req = GrowthDayAPI.buildBaseCustomListRequest<Comment>().newBuilder()
        .operation(CustomQueryOperation.LIST_COMMENT_BY_TYPE)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("type", "CommentType!", type)
        .variable("parentIdCreatedAt", "ModelCommentByTypeCompositeKeyConditionInput", input)
        .variable("sortDirection", "ModelSortDirection", ModelSortDirection.ASC)
        .build<PaginatedResult<Comment>>()

    return GrowthDayAPI.query(req)?.items?.toList()
}

data class ModelCommentByTypeInput(
    val beginsWith: ParentIdHash
)

data class ParentIdHash(
    val parentId: String
)
