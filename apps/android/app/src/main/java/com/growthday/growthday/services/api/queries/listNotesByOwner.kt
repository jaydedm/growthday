package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.Note
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun listNotesByOwner(
    owner: String,
    limit: Int,
    sortDirection: String = "DESC",
    nextRequest: GraphQLRequest<PaginatedResult<Note>>? = null
): PaginatedResult<Note> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Note>().newBuilder()
        .operation(CustomQueryOperation.LIST_NOTES_BY_OWNER)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("owner", "String!", owner)
        .variable("sortDirection", "ModelSortDirection", sortDirection)
        .variable("limit", "Int", limit)
        .build<PaginatedResult<Note>>()

    return GrowthDayAPI.query(nextRequest ?: req) ?: PaginatedResult(emptyList(), null)
}
