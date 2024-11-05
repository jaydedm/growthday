package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Note
import com.amplifyframework.datastore.generated.model.NotePinnedState
import com.google.gson.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI

suspend fun getNote(parentId: String, entityId: String): Note? {
    val owner = AuthSessionModel.getUser().userId
    val operation = "getNote"
    val document = """
            query GetNote(${'$'}parentId: ID!, ${'$'}entityId: String!, ${'$'}owner: String!) {
                $operation(parentId: ${'$'}parentId, entityId: ${'$'}entityId, owner: ${'$'}owner) {
                    content
                    parentId
                    parentType
                    entityId
                    entityType
                    pinnedState
                    createdAt
                    owner
                }
            }
        """.trimIndent()

    val variables = mapOf(
        "parentId" to parentId,
        "entityId" to entityId,
        "owner" to owner
    )

    val request = SimpleGraphQLRequest<GetNoteResponse>(
        document,
        variables,
        object : TypeToken<GetNoteResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getNote
}

data class GetNoteResponse(val getNote: Note)

suspend fun searchNotes(
    query: String,
    entityType: String? = null,
    from: Int = 0,
    size: Int = 10,
    sortDirections: List<String> = listOf("DESC"),
    sortFields: List<String> = listOf("createdAt"),
    pinned: Boolean
): List<Note>? {
    val operationName = "searchNotes"
    val document = """
        query SearchNotes(
            ${'$'}query: String,
            ${'$'}entityType: [String],
            ${'$'}from: Int,
            ${'$'}size: Int,
            ${'$'}sortFields: [String],
            ${'$'}sortDirections: [String],
            ${'$'}pinnedState: SearchNotesPinnedState,
        ) {
            $operationName(
                query: ${'$'}query,
                entityType: ${'$'}entityType,
                from: ${'$'}from,
                size: ${'$'}size,
                sortFields: ${'$'}sortFields,
                sortDirections: ${'$'}sortDirections,
                pinnedState: ${'$'}pinnedState,
            ) {
                parentId
                parentType
                content
                pinnedState
                entityType
                entityId
                owner
                createdAt
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "query" to query,
        "from" to from,
        "size" to size,
        "sortFields" to sortFields,
        "sortDirections" to sortDirections
    ).apply {
        entityType?.let {
            this["entityType"] = listOf(it)
        }
        if (pinned) {
            this["pinnedState"] = NotePinnedState.PINNED
        }
    }
    val listType = object : TypeToken<List<Note>>() {}.type

    val request = SimpleGraphQLRequest<List<Note>>(
        document,
        variables,
        listType,
        GsonVariablesSerializer(),
    )

    return GrowthDayAPI.query(request)
}

suspend fun listNotesByOwner(
    sortDirection: String = "DESC",
    limit: Int? = 10,
    nextToken: String?
): ListNotesResponse? {
    val owner = AuthSessionModel.getUser().userId
    val operationName = "listNotesByOwner"
    val document = """
        query ListNotesByOwner(
            ${'$'}owner: String!,
            ${'$'}sortDirection: ModelSortDirection,
            ${'$'}limit: Int,
            ${'$'}nextToken: String = null,
        ) {
            $operationName(
                owner: ${'$'}owner,
                sortDirection: ${'$'}sortDirection,
                limit: ${'$'}limit,
                nextToken: ${'$'}nextToken
            ) {
                nextToken
                items {
                    parentId
                    parentType
                    content
                    createdAt
                    entityId
                    entityType
                    owner
                    pinnedState
                    updatedAt
                }
            }
        }
    """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "owner" to owner,
        "sortDirection" to sortDirection,
        "limit" to limit,
        "nextToken" to nextToken,
    )

    val request = SimpleGraphQLRequest<ListNotesByOwnerResponse>(
        document,
        variables,
        object : TypeToken<ListNotesByOwnerResponse>() {}.type,
        GsonVariablesSerializer(),
    )

    return GrowthDayAPI.query(request)?.listNotesByOwner
}

data class ListNotesByOwnerResponse(val listNotesByOwner: ListNotesResponse)

data class ListNotesResponse(
    val items: List<Note>,
    val nextToken: String?
)
