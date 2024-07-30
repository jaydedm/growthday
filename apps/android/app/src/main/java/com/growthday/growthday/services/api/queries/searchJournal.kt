package com.growthday.growthday.services.api.queries

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Journal
import com.google.gson.reflect.TypeToken
import com.growthday.growthday.services.api.GrowthDayAPI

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
