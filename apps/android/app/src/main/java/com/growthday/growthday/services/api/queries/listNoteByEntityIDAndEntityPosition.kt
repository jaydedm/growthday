package com.growthday.growthday.services.api.queries
import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.datastore.generated.model.Note
import com.growthday.growthday.services.api.CustomQueryOperation
import com.growthday.growthday.services.api.GrowthDayAPI


suspend fun listNoteByEntityIDAndEntityPosition(entityId: String): List<Note>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Note>().newBuilder()
        .operation(CustomQueryOperation.LIST_NOTE_BY_ENTITY_ID_AND_ENTITY_POSITION)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("entityId", "ID!", entityId)
        .build<PaginatedResult<Note>>()

    return GrowthDayAPI.query(req)?.items?.toList()
}
