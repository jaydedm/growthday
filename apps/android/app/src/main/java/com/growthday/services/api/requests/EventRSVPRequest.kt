package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EventRSVP
import com.google.gson.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI

suspend fun getEventRSVP(parentId: String): EventRSVP? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            query GetEventRSVP(${'$'}owner: String!, ${'$'}parentId: ID!) {
                getEventRSVP(owner: ${'$'}owner, parentId: ${'$'}parentId) {
                    parentType
                    createdAt
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<GetEventRSVPResponse>() {}.type
    val variables = mapOf(
        "parentId" to parentId,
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

suspend fun createEventRSVP(
    createdAt: String,
    parentType: String,
    socialProofId: String,
    userProfileId: String,
    parentId: String,
): EventRSVP? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            mutation CreateEventRSVP(${'$'}input: CreateEventRSVPInput!) {
                createEventRSVP(input: ${'$'}input) {
                    owner
                    parentId
                    parentType
                    createdAt
                    updatedAt
                }
            }
        """.trimIndent()

    val input = mapOf(
        "parentId" to parentId,
        "owner" to owner,
        "createdAt" to createdAt,
        "parentType" to parentType,
        "socialProofId" to socialProofId,
        "userProfileId" to userProfileId
    )
    val request = SimpleGraphQLRequest<CreateEventRSVPResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<CreateEventRSVPResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.createEventRSVP
}

data class CreateEventRSVPResponse(val createEventRSVP: EventRSVP)

suspend fun deleteEventRSVP(parentId: String): EventRSVP? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            mutation DeleteEventRSVP(${'$'}input: DeleteEventRSVPInput!) {
                deleteEventRSVP(input: ${'$'}input) {
                    parentId
                    owner
                }
            }
        """.trimIndent()

    val input = mapOf(
        "parentId" to parentId,
        "owner" to owner,
    )
    val request = SimpleGraphQLRequest<DeleteEventRSVPResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<DeleteEventRSVPResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.deleteEventRSVP
}

data class DeleteEventRSVPResponse(val deleteEventRSVP: EventRSVP)
