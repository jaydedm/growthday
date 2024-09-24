package com.growthday.services.api.requests

import com.amplifyframework.api.aws.GsonVariablesSerializer
import com.amplifyframework.api.aws.SelectionSet
import com.amplifyframework.api.graphql.PaginatedResult
import com.amplifyframework.api.graphql.SimpleGraphQLRequest
import com.amplifyframework.datastore.generated.model.Entity
import com.amplifyframework.datastore.generated.model.EntityType
import com.amplifyframework.datastore.generated.model.JoinMeetupResponse
import com.amplifyframework.datastore.generated.model.StartMeetupResponse
import com.google.gson.reflect.TypeToken
import com.growthday.services.api.CustomQueryOperation
import com.growthday.services.api.GrowthDayAPI
import com.growthday.services.api.ModelSortDirection

suspend fun listMeetups(
    type: EntityType,
    limit: Int,
    sortDirection: ModelSortDirection = ModelSortDirection.DESC,
): PaginatedResult<Entity>? {
    val req = GrowthDayAPI.buildBaseCustomListRequest<Entity>().newBuilder()
        .operation(CustomQueryOperation.LIST_ENTITY_BY_ENTITY_TYPE_AND_PUBLISH_AT)
        .variable("entityType", "EntityType!", type)
        .variable("limit", "Int", limit)
        .variable("sortDirection", "ModelSortDirection", sortDirection.name)
        .selectionSet(
            SelectionSet(
                " ",
                hashSetOf(
                    SelectionSet("nextToken"),
                    SelectionSet(
                        "items",
                        hashSetOf(
                            SelectionSet("title"),
                            SelectionSet("entityType"),
                            SelectionSet("description"),
                            SelectionSet("visibility"),
                            SelectionSet("slugId"),
                            SelectionSet("startTime"),
                            SelectionSet("duration"),
                            SelectionSet("authorPublicProfileId"),
                            SelectionSet(
                                "images",
                                hashSetOf(
                                    SelectionSet("width"),
                                    SelectionSet("height"),
                                    SelectionSet("imageType"),
                                    SelectionSet("url"),
                                )
                            )
                        )
                    )
                )
            )
        )
        .build<PaginatedResult<Entity>>()
    return GrowthDayAPI.query(req)
}

suspend fun joinMeetup(slugId: String): JoinMeetupResponse? {
    val document = """
            mutation JoinMeetup(${'$'}slugId: String!) {
                joinMeetup(slugId: ${'$'}slugId) {
                    token
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<JoinResponse>() {}.type
    val request = SimpleGraphQLRequest<JoinResponse>(
        document,
        mapOf("slugId" to slugId),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.getJoinMeetupResponse
}

suspend fun startMeetup(slugId: String): StartMeetupResponse? {
    val document = """
            mutation StartMeetup(${'$'}slugId: String!) {
                startMeetup(slugId: ${'$'}slugId) {
                    token,
                    url
                }
            }
        """.trimIndent()

    val responseType = object : TypeToken<StartResponse>() {}.type
    val request = SimpleGraphQLRequest<StartResponse>(
        document,
        mapOf("slugId" to slugId),
        responseType,
        GsonVariablesSerializer()
    )

    return GrowthDayAPI.mutate(request)?.getStartMeetupResponse
}

data class StartResponse(
    val getStartMeetupResponse: StartMeetupResponse
)

data class JoinResponse(
    val getJoinMeetupResponse: JoinMeetupResponse
)
