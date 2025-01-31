package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.EventRsvp
import com.google.gson.reflect.TypeToken
import com.growthday.models.AuthSessionModel
import com.growthday.services.api.GrowthDayAPI

suspend fun getEventRsvp(parentId: String): EventRsvp? {
    val owner = AuthSessionModel.getUser().userId
    val operationName = "getEventRsvp"
    val document = """
            query GetEventRsvp(${'$'}owner: String!, ${'$'}parentId: ID!) {
                $operationName(owner: ${'$'}owner, parentId: ${'$'}parentId) {
                    parentType
                    createdAt
                    eventStartTime
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<GetEventRsvpResponse>() {}.type
    val variables = mapOf(
        "parentId" to parentId,
        "owner" to owner
    )

    val request = SimpleGraphQLRequest<GetEventRsvpResponse>(
        document,
        variables,
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.query(request)?.getEventRsvp
}

data class GetEventRsvpResponse(val getEventRsvp: EventRsvp)

suspend fun createEventRsvp(
    parentId: String,
    createdAt: String,
    parentType: String,
    eventStartTime: String,
    socialProofId: String? = null,
    meetupId: String? = null,
): EventRsvp? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            mutation CreateEventRsvp(${'$'}input: CreateEventRsvpInput!) {
                createEventRsvp(input: ${'$'}input) {
                    owner
                    parentId
                    parentType
                    createdAt
                    updatedAt
                    eventStartTime
                }
            }
        """.trimIndent()

    val input = mutableMapOf(
        "parentId" to parentId,
        "owner" to owner,
        "createdAt" to createdAt,
        "parentType" to parentType,
        "userProfileId" to owner,
        "eventStartTime" to eventStartTime
    )

    socialProofId?.let {
        input["socialProofId"] = it
    }

    meetupId?.let {
        input["meetupId"] = it
    }

    val request = SimpleGraphQLRequest<CreateEventRsvpResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<CreateEventRsvpResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.createEventRsvp
}

data class CreateEventRsvpResponse(val createEventRsvp: EventRsvp)

suspend fun deleteEventRsvp(parentId: String): EventRsvp? {
    val owner = AuthSessionModel.getUser().userId
    val document = """
            mutation DeleteEventRsvp(${'$'}input: DeleteEventRsvpInput!) {
                deleteEventRsvp(input: ${'$'}input) {
                    parentId
                    owner
                }
            }
        """.trimIndent()

    val input = mapOf(
        "parentId" to parentId,
        "owner" to owner,
    )
    val request = SimpleGraphQLRequest<DeleteEventRsvpResponse>(
        document,
        mapOf("input" to input),
        object : TypeToken<DeleteEventRsvpResponse>() {}.type,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.deleteEventRsvp
}

data class DeleteEventRsvpResponse(val deleteEventRsvp: EventRsvp)
