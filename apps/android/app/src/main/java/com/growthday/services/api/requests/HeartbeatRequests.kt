package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.SendViewHeartbeatReturnType
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.GrowthDayAPI

suspend fun sendViewHeartbeat(
    entityId: String,
    sessionId: String? = null,
): SendViewHeartbeatReturnType? {
    val operationName = "sendViewHeartbeat"
    val document = """
            mutation SendViewHeartbeat(${'$'}entityId: ID!, ${'$'}sessionId: ID) {
                $operationName(entityId: ${'$'}entityId, sessionId: ${'$'}sessionId) {
                    heartbeatCount
                    sessionId
                    updatedAt
                }
            }
        """.trimIndent()

    val variables = mutableMapOf<String, Any?>(
        "entityId" to entityId,
        "sessionId" to sessionId
    )

    val request = SimpleGraphQLRequest<SendHeartbeatResponse>(
        document,
        variables,
        object : TypeToken<SendHeartbeatResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.sendViewHeartbeat
}

data class SendHeartbeatResponse(val sendViewHeartbeat: SendViewHeartbeatReturnType)
