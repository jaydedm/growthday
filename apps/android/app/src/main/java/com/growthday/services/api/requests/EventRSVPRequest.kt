package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EventRSVP
import com.google.gson.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI

suspend fun getEventRSVP(entityId: String): EventRSVP? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            query GetEventRSVP(${'$'}owner: String!, ${'$'}entityId: ID!) {
                getEventRSVP(owner: ${'$'}owner, entityId: ${'$'}entityId) {
                    createdAt
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<GetEventRSVPResponse>() {}.type
    val variables = mapOf(
        "entityId" to entityId,
        "owner" to owner
    )

    val request = SimpleGraphQLRequest<GetEventRSVPResponse>(
        document,
        variables,
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getEventRSVP
}

data class GetEventRSVPResponse(val getEventRSVP: EventRSVP)
