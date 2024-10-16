package com.growthday.services.api.queries
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.Note
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI


suspend fun listNoteByEntityIDAndEntityPosition(parentId: String): List<Note>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Note>().newBuilder()
        .operation(CustomQueryOperation.LIST_NOTE_BY_PARENT_ID_AND_ENTITY_POSITION)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("parentId", "ID!", parentId)
        .build<PaginatedResult<Note>>()

    return GrowthDayAPI.query(req)?.items?.toList()
}
