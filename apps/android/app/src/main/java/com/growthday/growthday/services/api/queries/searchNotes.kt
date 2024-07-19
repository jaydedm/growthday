package com.growthday.growthday.services.api.queries
import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Note
import com.google.gson.reflect.TypeToken
import com.growthday.growthday.services.api.GrowthDayAPI

suspend fun searchNotes(
    query: String,
    entityType: String? = null,
    from: Int = 0,
    size: Int = 10,
    sortDirections: List<String> = listOf("DESC"),
    sortFields: List<String> = listOf("createdAt")
): List<Note>? {
    val operationName = "searchNotes"
    val document = """
        query SearchNotes(
            ${'$'}query: String,
            ${'$'}entityType: [String],
            ${'$'}from: Int,
            ${'$'}size: Int,
            ${'$'}sortFields: [String],
            ${'$'}sortDirections: [String]
        ) {
            $operationName(
                query: ${'$'}query,
                entityType: ${'$'}entityType,
                from: ${'$'}from,
                size: ${'$'}size,
                sortFields: ${'$'}sortFields,
                sortDirections: ${'$'}sortDirections
            ) {
                id
                content
                pinned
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
        entityType?.let { this["entityType"] = listOf(it) }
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
