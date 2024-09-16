package com.growthday.services.api.requests

import com.amplifyframework.api.aws.AuthorizationType
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.GraphQLRequest
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Journal
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI

suspend fun listJournalByOwner(
    owner: String,
    limit: Int,
    sortDirection: String = "DESC",
    nextRequest: GraphQLRequest<PaginatedResult<Journal>>? = null
): PaginatedResult<Journal> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Journal>().newBuilder()
        .operation(CustomQueryOperation.LIST_JOURNAL_BY_OWNER)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("owner", "String!", owner)
        .variable("sortDirection", "ModelSortDirection", sortDirection)
        .variable("limit", "Int", limit)
        .build<PaginatedResult<Journal>>()

    return GrowthDayAPI.query(nextRequest ?: req) ?: PaginatedResult(emptyList(), null)
}

suspend fun searchJournal(
    query: String,
    journalType: List<String>? = null,
    from: Int = 0,
    size: Int = 10,
    sortDirections: List<String> = listOf("DESC"),
    sortFields: List<String> = listOf("datetime")
): List<Journal>? {
    val operationName = "searchJournals"
    val document = """
        query SearchJournals(
            ${'$'}query: String,
            ${'$'}journalType: [String],
            ${'$'}from: Int,
            ${'$'}size: Int,
            ${'$'}sortFields: [String],
            ${'$'}sortDirections: [String]
        ) {
            $operationName(
                query: ${'$'}query,
                journalType: ${'$'}journalType,
                from: ${'$'}from,
                size: ${'$'}size,
                sortFields: ${'$'}sortFields,
                sortDirections: ${'$'}sortDirections
            ) {
                id
                journalType
                datetime
                responses
                customPrompts
                images {
                    height
                    width
                    s3Key
                }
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
        journalType?.let { this["journalType"] = it }
    }

    val listType = object : TypeToken<List<Journal>>() {}.type

    val request = SimpleGraphQLRequest<List<Journal>>(
        document,
        variables,
        listType,
        GsonVariablesSerializer(),
    )

    return GrowthDayAPI.query(request)
}

suspend fun listJournalByParentId(
    parentId: String,
    limit: Int = 1000,
    sortDirection: String = "DESC",
    nextRequest: GraphQLRequest<PaginatedResult<Journal>>? = null
): PaginatedResult<Journal> {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Journal>().newBuilder()
        .operation(CustomQueryOperation.LIST_JOURNAL_BY_PARENT_ID)
        .authorizationType(AuthorizationType.AMAZON_COGNITO_USER_POOLS)
        .variable("parentId", "String", parentId)
        .variable("sortDirection", "ModelSortDirection", sortDirection)
        .variable("limit", "Int", limit)
        .build<PaginatedResult<Journal>>()

    return GrowthDayAPI.query(nextRequest ?: req) ?: PaginatedResult(emptyList(), null)
}
